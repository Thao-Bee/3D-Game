# Use preinstalled OpenCV on the local Windows PC (no system installation). Cloud uses bundled ffmpeg CLI.
import cv2, sys, pathlib
d,out=pathlib.Path(sys.argv[1]),sys.argv[2]
files=sorted(d.glob('f????.png')); assert len(files)==420, len(files)
w=cv2.VideoWriter(out,cv2.VideoWriter_fourcc(*'mp4v'),60,(1280,720))
assert w.isOpened(), 'preinstalled OpenCV MP4 encoder unavailable'
for p in files:
 im=cv2.imread(str(p)); assert im is not None and im.shape[:2]==(720,1280),p
 w.write(im)
w.release()
c=cv2.VideoCapture(out);assert c.isOpened() and int(c.get(cv2.CAP_PROP_FRAME_COUNT))==420
print('MP4',out,'frames',c.get(cv2.CAP_PROP_FRAME_COUNT),'fps',c.get(cv2.CAP_PROP_FPS));c.release()
