set -e
V=/tmp/vid/voix/t; S=/tmp/vid/sfx
ms(){ python3 -c "print(int($1*1000))"; }
ffmpeg -y -hide_banner -loglevel error \
 -i $V/n1.wav -i $V/n2.wav -i $V/n3.wav -i $V/n4.wav -i $V/n5.wav -i $V/mere.wav -i $V/lina.wav -i $V/noe.wav \
 -i $S/boom.mp3 -i $S/siren.mp3 -i $S/phone.mp3 -i $S/growl.mp3 -i $S/drag.mp3 -i $S/knock.mp3 -i $S/horde.mp3 \
 -i $S/heart.mp3 -i $S/slam.mp3 -i $S/drone.mp3 \
 -filter_complex "
 [0]adelay=400|400,volume=1.0[n1];
 [1]adelay=22800|22800[n2];
 [2]adelay=47900|47900[n3];
 [3]adelay=61800|61800[n4];
 [4]adelay=74000|74000[n5];
 [5]highpass=f=350,lowpass=f=3200,acompressor=threshold=-20dB:ratio=4,volume=2.2,aecho=0.6:0.3:25:0.2,adelay=18600|18600[mere];
 [6]volume=1.1,adelay=43400|43400[lina];
 [7]volume=1.5,adelay=69400|69400[noe];
 [8]asplit=4[b1][b2][b3][b4];
 [b1]volume=0.9,adelay=0|0[boom1]; [b2]volume=0.45,adelay=61050|61050[boom2]; [b3]volume=0.9,adelay=73300|73300[boom3]; [b4]volume=0.6,adelay=43300|43300[boom4];
 [9]atrim=0:13,afade=t=in:d=1.5,afade=t=out:st=9:d=4,volume=0.16,adelay=11800|11800[siren];
 [10]volume=0.9,adelay=18000|18000[phone];
 [11]asplit=2[g1][g2]; [g1]volume=0.55,adelay=29400|29400[growl1]; [g2]volume=0.25,adelay=64000|64000[growl2];
 [12]atrim=2:4,afade=t=out:st=1.4:d=0.6,volume=0.7,asplit=2[d1][d2]; [d1]adelay=34200|34200[drag1]; [d2]adelay=56000|56000[drag2];
 [13]asplit=4[k1][k2][k3][k4]; [k1]volume=1.0,adelay=41350|41350[knock1]; [k2]volume=0.55,adelay=61900|61900[knock2]; [k3]volume=0.5,adelay=63000|63000[knock3]; [k4]volume=0.7,adelay=44200|44200[knock4];
 [14]atrim=0:26,afade=t=in:d=1,afade=t=out:st=21:d=5,volume=0.14,adelay=42800|42800[horde];
 [15]asplit=2[h1][h2]; [h1]atrim=0:3,afade=t=out:st=2.2:d=0.8,volume=1.0,adelay=53700|53700[heart1]; [h2]atrim=0:5,afade=t=in:d=0.5,afade=t=out:st=4:d=1,volume=0.8,adelay=69000|69000[heart2];
 [16]volume=1.2,adelay=61080|61080[slam];
 [17]atrim=0:79,afade=t=in:d=2,afade=t=out:st=75:d=3.5,volume=0.13[drone];
 [n1][n2][n3][n4][n5][mere][lina][noe]amix=inputs=8:normalize=0,highpass=f=80,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-22dB:ratio=3:attack=5:release=120:makeup=4[voices];
 [voices]asplit=3[vo][vsc][vsc2];
 [drone][siren][horde]amix=inputs=3:normalize=0[bed];
 [bed][vsc]sidechaincompress=threshold=0.01:ratio=14:attack=10:release=400[bedd];
 [boom1][boom2][boom3][boom4][phone][growl1][growl2][drag1][drag2][knock1][knock2][knock3][knock4][heart1][heart2][slam]amix=inputs=16:normalize=0[fx0];
 [fx0][vsc2]sidechaincompress=threshold=0.02:ratio=5:attack=5:release=250[fx];
 [vo][bedd][fx]amix=inputs=3:normalize=0:weights=1.6 1 0.8,apad=whole_dur=78.5,atrim=0:78.5,loudnorm=I=-14:TP=-1.5:LRA=7[out]" \
 -map "[out]" -ar 48000 -ac 2 /tmp/vid/mix.wav
ffprobe -v error -show_entries format=duration -of csv=p=0 /tmp/vid/mix.wav
