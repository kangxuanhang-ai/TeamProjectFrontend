export default defineAppConfig({
  pages: [
    'pages/fujin/index',
    'pages/liaotian/index',
    'pages/room/index',
    'pages/fabu/index',
    'pages/yule/index',
    'pages/yule/chat/index',
    'pages/wode/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: 'WeChat',
    navigationBarTextStyle: 'black',

  },
   tabBar: {
    color: '#666', // 未选中文字颜色
    selectedColor: '#007aff', // 选中文字颜色
    backgroundColor: '#fff', // 背景色
    borderStyle: 'black', // 顶部边框
    list: [
       {
        pagePath: 'pages/fujin/index',
        text: '附近',
        iconPath: './static/附近.png',
        selectedIconPath: './static/附近1.png',
      },
      {
        pagePath: 'pages/liaotian/index',
        text: '聊天',
        iconPath: './static/聊天.png',
        selectedIconPath: './static/聊天 (1).png',
      },

      {
        pagePath: 'pages/fabu/index',
        text: '发布',
        iconPath: './static/发布.png',
        selectedIconPath: './static/发布 (1).png',
      },
      {
        pagePath: 'pages/yule/index',
        text: '娱乐',
        iconPath: './static/娱乐.png',
        selectedIconPath: './static/娱乐 (1).png',
      },
      {
        pagePath: 'pages/wode/index',
        text: '我的',
        iconPath: './static/我的.png',
        selectedIconPath: './static/我的 (1).png',
      },

    ]
  },
})
