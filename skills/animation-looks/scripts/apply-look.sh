#!/bin/sh
# Put one of the looks over a finished video or image with ffmpeg alone.
#   sh apply-look.sh <look> <input> <output>      look: pixel flat comic storybook hologram neon blueprint thermal terminal
# The filter covers the whole picture (ground, text and characters alike), because a finished file has no layers.
# For a look on the characters only, restyle at the source instead (see SKILL.md, route A).
set -eu
[ "$#" -eq 3 ] || { echo "usage: sh apply-look.sh <look> <input> <output>" >&2; exit 2; }
look=$1; input=$2; output=$3
[ -f "$input" ] || { echo "no such file: $input" >&2; exit 2; }

case "$output" in -*) output="./$output" ;; esac
case "$input" in -*) input="./$input" ;; esac

BLOCK=${BLOCK:-12}        # mosaic block in px of the source (pixel, terminal)
case "$BLOCK" in ''|*[!0-9]*|0) echo "BLOCK must be a whole number of 1 or more" >&2; exit 2 ;; esac
LINES="drawgrid=w=iw+8:h=6:t=2:c=black@0.32"   # screen lines every 6 px (hologram, terminal)
# Down by BLOCK, up again, then cut back to the size it came in (the round trip can leave it a few px off).
MOSAIC="split[whole][size];[whole]scale='max(1,trunc(iw/$BLOCK))':'max(1,trunc(ih/$BLOCK))':flags=area,scale=iw*$BLOCK+$BLOCK:ih*$BLOCK+$BLOCK:flags=neighbor[big];[big][size]scale2ref=w=iw:h=ih:flags=neighbor[fit][gone];[gone]nullsink;[fit]null"
LEVELS="lutrgb=r='min(4,floor(val*5/256))*63.75':g='min(4,floor(val*5/256))*63.75':b='min(4,floor(val*5/256))*63.75'"   # five levels a channel
# Blend in RGB: a screen blend on YUV planes shifts every colour towards purple.
GLOW="format=gbrp,split[sharp][soft];[soft]gblur=sigma=14[halo];[sharp][halo]blend=all_mode=screen:all_opacity=0.55"

hold=""                   # poses a second for a look that steps (video only)
case "$look" in
  pixel)     graph="$MOSAIC"; hold=10 ;;
  flat)      graph="smartblur=lr=2.5:ls=-0.4,lutrgb=r='round(val/42.5)*42.5':g='round(val/42.5)*42.5':b='round(val/42.5)*42.5'" ;;
  comic)     graph="format=gbrp,split[paint][trace];[paint]$LEVELS[flat];[trace]edgedetect=low=0.08:high=0.22,negate,erosion,format=gbrp[ink];[flat][ink]blend=all_mode=multiply" ;;
  storybook) hold=8; graph="eq=saturation=0.78,colorbalance=rm=0.06:bm=-0.06,noise=alls=5:allf=t" ;;
  hologram)  graph="format=gray,format=gbrp,colorchannelmixer=rr=0.25:gg=0.95:bb=1.05,eq=brightness=0.04,$GLOW,$LINES" ;;
  neon)      graph="eq=saturation=1.5:contrast=1.08,$GLOW" ;;
  blueprint) graph="edgedetect=low=0.06:high=0.18,dilation,format=gbrp,lutrgb=r='15+val*0.94':g='76+val*0.70':b='129+val*0.49'" ;;
  thermal)   graph="format=gray,format=gbrp,curves=r='0/0.1 0.25/0.55 0.5/0.95 0.75/1 1/1':g='0/0 0.25/0 0.5/0.35 0.75/0.85 1/1':b='0/0.45 0.25/0.5 0.5/0.1 0.75/0 1/0.7'" ;;
  terminal)  hold=10; graph="$MOSAIC,format=gray,format=gbrp,colorchannelmixer=rr=0.35:gg=1.05:bb=0.35,$LINES" ;;
  paper)     echo "paper is the base look: nothing to apply" >&2; exit 2 ;;
  *)         echo "unknown look: $look" >&2; exit 2 ;;
esac

kind=$(printf '%s' "${output##*.}" | tr '[:upper:]' '[:lower:]')
case "$kind" in
  png|jpg|jpeg) ffmpeg -hide_banner -loglevel error -y -i "$input" -filter_complex "$graph" -frames:v 1 "$output" ;;
  mp4|mov|mkv) [ -z "$hold" ] || graph="fps=$hold,$graph"
     ffmpeg -hide_banner -loglevel error -y -i "$input" -filter_complex "$graph,format=yuv420p" -c:v libx264 -crf 18 -preset medium -c:a copy "$output" ;;
  *) echo "output must end in .png .jpg .jpeg .mp4 .mov or .mkv" >&2; exit 2 ;;
esac
echo "wrote $output ($look)"
