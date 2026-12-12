set -e
V=/tmp/vid3/voix/t; S=/tmp/vid3/sfx
ffmpeg -y -hide_banner -loglevel error \
 -i $V/n1.wav -i $V/lina1.wav -i $V/n2.wav -i $V/noe1.wav -i $V/n3.wav -i $V/n4.wav -i $V/lina2.wav -i $V/n5.wav -i $V/n6.wav -i $V/noe2.wav -i $V/n7.wav -i $V/radio.wav -i $V/n8.wav \
 -i $S/drone.mp3 -i $S/scratch.mp3 -i $S/creak.mp3 -i $S/slam.mp3 -i $S/boom.mp3 -i $S/heart.mp3 -i $S/dog.mp3 -i $S/radio.mp3 \
 -filter_complex "
 [0]adelay=400|400[a0];[1]volume=1.1,adelay=21000|21000[a1];[2]adelay=25700|25700[a2];[3]volume=1.4,adelay=30200|30200[a3];
 [4]adelay=33600|33600[a4];[5]adelay=45100|45100[a5];[6]volume=1.1,adelay=47200|47200[a6];[7]adelay=50700|50700[a7];
 [8]adelay=65600|65600[a8];[9]volume=1.4,adelay=70600|70600[a9];[10]adelay=75500|75500[a10];[12]adelay=92200|92200[a12];
 [a0][a1][a2][a3][a4][a5][a6][a7][a8][a9][a10][a12]amix=inputs=12:normalize=0,highpass=f=80,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-22dB:ratio=3:attack=5:release=120:makeup=4[v0];
 [11]highpass=f=400,lowpass=f=3200,acrusher=bits=10:mix=0.25,volume=2.2,adelay=84000|84000[rv];
 [v0][rv]amix=inputs=2:normalize=0[voices];
 [voices]asplit=3[vo][vsc][vsc2];
 [13]atrim=0:100,afade=t=in:d=2,afade=t=out:st=96:d=4,volume=0.13[bed];
 [bed][vsc]sidechaincompress=threshold=0.01:ratio=14:attack=10:release=400[bedd];
 [14]asplit=3[c1][c2][c3];[c1]atrim=0:5,afade=t=in:d=1,afade=t=out:st=4:d=1,volume=0.45,adelay=8000|8000[scr1];[c2]atrim=5:9,afade=t=in:d=1,afade=t=out:st=3:d=1,volume=0.5,adelay=40500|40500[scr2];[c3]atrim=2:4,afade=t=out:st=1.4:d=0.6,volume=0.6,adelay=62000|62000[scr3];
 [15]asplit=3[k1][k2][k3];[k1]volume=0.8,adelay=25600|25600[cr1];[k2]volume=0.6,adelay=39000|39000[cr2];[k3]volume=0.9,adelay=44700|44700[cr3];
 [16]asplit=2[s1][s2];[s1]volume=0.9,adelay=46300|46300[sl1];[s2]volume=0.5,adelay=46450|46450[sl2];
 [17]asplit=3[b1][b2][b3];[b1]volume=0.8[boom1];[b2]volume=0.9,adelay=46300|46300[boom2];[b3]volume=1.0,adelay=90950|90950[boom3];
 [18]asplit=2[h1][h2];[h1]atrim=0:4,afade=t=out:st=3.2:d=0.8,volume=0.7,adelay=47000|47000[heart1];[h2]atrim=0:3.5,afade=t=in:d=0.5,afade=t=out:st=2.8:d=0.7,volume=0.6,adelay=60500|60500[heart2];
 [19]asplit=2[d1][d2];[d1]atrim=0:5,afade=t=out:st=4:d=1,volume=0.55,adelay=64700|64700[dog1];[d2]atrim=5:9,afade=t=in:d=0.5,afade=t=out:st=3:d=1,volume=0.35,adelay=71000|71000[dog2];
 [20]asplit=2[r1][r2];[r1]atrim=0:2.3,afade=t=in:d=0.3,volume=0.55,adelay=81800|81800[st1];[r2]atrim=10:16.9,volume=0.22,adelay=84000|84000[st2];
 [heart1][heart2][scr1][scr2][scr3][cr1][cr2][cr3][sl1][sl2][boom1][boom2][boom3][dog1][dog2][st1][st2]amix=inputs=17:normalize=0[fx0];
 [fx0][vsc2]sidechaincompress=threshold=0.02:ratio=5:attack=5:release=250[fx];
 [vo][bedd][fx]amix=inputs=3:normalize=0:weights=1.6 1 0.8,apad=whole_dur=100,atrim=0:100,loudnorm=I=-14:TP=-1.5:LRA=7[out]" \
 -map "[out]" -ar 48000 -ac 2 /tmp/vid3/mix.wav
ffprobe -v error -show_entries format=duration -of csv=p=0 /tmp/vid3/mix.wav
