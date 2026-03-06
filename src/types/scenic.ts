export interface ScenicSpot {
  id: string;
  name: string;
  description: string;
  icon: string;
  image: string;
  prompt: string;
}

export const SCENIC_SPOTS: ScenicSpot[] = [
  {
    id: 'lanyanlei',
    name: '蓝眼泪',
    description: '梦幻荧光海',
    icon: '💧',
    image: '/scenic/lanyanlei.jpg',
    prompt: '福建平潭蓝眼泪奇观场景。夜间荧光海，蓝色发光海浪拍打沙滩，夜光藻发出梦幻蓝光，浪漫夜景，平潭岛最著名的自然奇观，海岛夜色'
  },
  {
    id: 'shipaiyang',
    name: '石牌洋',
    description: '海上双塔',
    icon: '⛵',
    image: '/scenic/shipaiyang.jpg',
    prompt: '福建平潭石牌洋场景。半洋石帆奇观，两块巨型花岗岩如扬起的风帆屹立于海中，海蚀地貌，蔚蓝大海，平潭岛标志性景点，东海仙境'
  },
  {
    id: 'fengtian',
    name: '风车田',
    description: '长江澳风车',
    icon: '💨',
    image: '/scenic/fengtian.jpg',
    prompt: '福建平潭长江澳风车田场景。白色风力发电机群立于山海之间，蓝天白云，清新自然，平潭岛最美海岸线，网红打卡圣地'
  },
  {
    id: 'longwangtou',
    name: '龙王头',
    description: '最美日出',
    icon: '🌅',
    image: '/scenic/longwangtou.jpg',
    prompt: '福建平潭龙王头海滩场景。金色日出映照海面，晨曦中的沙滩，海渔广场，清晨第一缕阳光，平潭岛最美日出观赏地，坛南湾风光'
  },
  {
    id: 'houyan',
    name: '68海里',
    description: '猴研岛',
    icon: '🏝️',
    image: '/scenic/houyan.jpg',
    prompt: '福建平潭猴研岛场景。68海里景区，祖国大陆距离台湾岛最近的地方，红色沿海公路，海岛奇石风光，两岸情怀，日落观景圣地'
  },
  {
    id: 'none',
    name: '无背景',
    description: '纯色背景',
    icon: '🚫',
    image: '',
    prompt: ''
  }
];
