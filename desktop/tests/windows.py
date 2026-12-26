from pywinauto import Desktop
from pathlib import Path
import time,subprocess,json,sqlite3,sys
sys.stdout.reconfigure(encoding="utf-8")
folder=Path('portable')
def launch():
    global proc,win
    proc=subprocess.Popen([str((folder/'CC Random Name Picker.exe').resolve())])
    win=Desktop(backend='uia').window(process=proc.pid,title='CC课堂点名神器')
    win.wait('visible',timeout=30)
    time.sleep(3)
    print([(c.element_info.control_type,c.window_text()) for c in win.descendants()][:50])
def close():
    win.close()
    assert proc.wait(timeout=15)==0
def click(title):
    for i in range(20):
        for el in win.descendants():
            if el.window_text()==title and el.element_info.control_type in ['Button','CheckBox','TabItem']:
                el.click_input()
                time.sleep(.5)
                return
        time.sleep(.3)
    raise AssertionError(title)
launch()
win.capture_as_image().save('startup.png')
click('设置')
click('背景')
click('恢复默认山水背景')
close()
db=folder/'Data'/'classroom.db'
conn=sqlite3.connect(db)
data=json.loads(conn.execute('SELECT data FROM classroom').fetchone()[0])
data.update(classes=[dict(title='测试班',names=list('甲乙丙丁'),round=1,history=[])],current=0,speak=False)
conn.execute('UPDATE classroom SET data=?',(json.dumps(data),))
conn.commit()
conn.close()
launch()
click('增加')
for start in ['开始点名','继续点名']:
    click(start)
    click('停止点名')
click('随机分组')
click('开始分组')
win.capture_as_image().save('windows.png')
close()
folder=folder.rename('移动 教室')
launch()
click('点名记录')
win.capture_as_image().save('history.png')
close()
