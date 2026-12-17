import {tr} from './locale.js'
// 部件编号和三维装配组一一对应。tip 用未分解、未施加观察旋转的局部坐标。
// 同一处能标出一组一起工作的零件，例如磁带的左右卷盘。
export const components=[
  [
    {label:tr('握柄'),code:'GRIP',groups:[1],tip:[-1.68,.16,.469],pose:[.278,-.77],
      text:tr('从内向外是固定板、带纹橡胶、黄条和锁片。缩短行程，看螺钉怎样穿过锁片。')},
    {label:tr('顶盖'),code:'BRIDGE',groups:[2],tip:[1.519,.982,.178],pose:[.492,.44],
      text:tr('分开底板、接点排、外壳与机顶热靴。两枚旋钮的滚花环和顶片各有一层。')},
    {label:tr('前镜组'),code:'LENS',groups:[6],tip:[1.115,-.426,1.638],pose:[.265,.93],
      text:tr('沿光轴看三片镀膜玻璃、九片光圈叶片和前压圈。光圈值与「光圈叶片」海报联动。')}
  ],[
    {label:tr('卷盘'),code:'REELS',groups:[4,5],tip:[-1.18,-.058,.19],pose:[.419,-.654],
      text:tr('两盘的卷径不同。沿轴拉出轮芯、止推圈和支承片，就能看见轴孔内壁。')},
    {label:tr('前壳'),code:'COVER',groups:[1],tip:[1.746,.67,.32],pose:[.49,.662],
      text:tr('透明面板与防刮圈分离。继续拉开，可以看见读数窗、上标贴与四颗角螺钉。')},
    {label:tr('导轮'),code:'GUIDE',groups:[3],tip:[1.914,-1.014,.154],pose:[.471,-.54],
      text:tr('从侧面看滚筒、轴心、垫圈和黄色轴帽。合拢时，磁带沿着导轮贴住下沿压带垫。')}
  ],
  [
    {label:tr("外壳"),code:'CASE',groups:[1],tip:[-1.36, -0.51, 0.78],pose:[.25,.52],text:tr("可分离的面板与框架围住显示模块。")},
    {label:tr("显示屏"),code:'DISPLAY',groups:[3],tip:[-0.42, 0.3, 0.84],pose:[.25,.52],text:tr("显示器绘制两路合成信号，不播放真人音频。")},
    {label:tr("接口与背板"),code:'PORT',groups:[4],tip:[0.76, 0.5, -0.77],pose:[.25,.52],text:tr("查看背板沿框架拆开的方向。")}
  ],
  [
    {label:tr("卷盘"),code:'REEL',groups:[1, 2],tip:[-0.94, 0.53, 0.93],pose:[.25,.52],text:tr("一对卷盘共同组织开盘磁带的路径。")},
    {label:tr("磁头组"),code:'HEAD',groups:[3],tip:[0.17, -0.3, 0.98],pose:[.25,.52],text:tr("磁带从导向轮之间经过磁头。")},
    {label:tr("操作面板"),code:'CTRL',groups:[4],tip:[1.34, -0.75, 0.96],pose:[.25,.52],text:tr("纸带与磁带设备只作为档案的虚构展件。")}
  ],
  [
    {label:tr("防护网"),code:'MESH',groups:[3],tip:[-0.4, 1, 0.38],pose:[.25,.52],text:tr("护网保护下方的两个拾音头。")},
    {label:tr("独立拾音头"),code:'PAIR',groups:[1, 2],tip:[0.43, 0.93, 0.27],pose:[.25,.52],text:tr("左右拾音头各自固定在横架上。")},
    {label:tr("底部接口"),code:'XLR',groups:[4],tip:[0.08, -1.72, 0.09],pose:[.25,.52],text:tr("接头的三枚金属触点从底部露出。")}
  ],
]
