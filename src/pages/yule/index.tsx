import { View, Text, Image } from '@tarojs/components'
import Taro, { useLoad } from '@tarojs/taro'
import './index.less'

export default function YulePage() {
  useLoad(() => {
    console.log('娱乐页面已加载')
  })

  const goToAIChat = () => {
    Taro.navigateTo({ url: '/pages/yule/chat/index' })
  }

  return (
    <View className='yule-page'>
      {/* 顶部标题 */}
      <View className='yule-header'>
        <Text className='yule-title'>娱乐中心</Text>
        <Text className='yule-subtitle'>发现更多精彩</Text>
      </View>

      {/* AI 聊天入口卡片 */}
      <View className='yule-card ai-chat-card' onClick={goToAIChat}>
        <View className='card-icon-wrap ai-icon'>
          <Text className='card-icon'>🤖</Text>
        </View>
        <View className='card-info'>
          <Text className='card-name'>AI 智能对话</Text>
          <Text className='card-desc'>与 DeepSeek AI 畅聊，解答疑惑、聊天娱乐</Text>
        </View>
        <View className='card-arrow'>
          <Text className='arrow-text'>›</Text>
        </View>
      </View>

      {/* 占位卡片 - 更多功能 */}
      <View className='yule-card coming-card'>
        <View className='card-icon-wrap game-icon'>
          <Text className='card-icon'>🎮</Text>
        </View>
        <View className='card-info'>
          <Text className='card-name'>小游戏</Text>
          <Text className='card-desc'>敬请期待...</Text>
        </View>
        <View className='card-tag'>
          <Text className='tag-text'>即将上线</Text>
        </View>
      </View>

      <View className='yule-card coming-card'>
        <View className='card-icon-wrap music-icon'>
          <Text className='card-icon'>🎵</Text>
        </View>
        <View className='card-info'>
          <Text className='card-name'>音乐推荐</Text>
          <Text className='card-desc'>敬请期待...</Text>
        </View>
        <View className='card-tag'>
          <Text className='tag-text'>即将上线</Text>
        </View>
      </View>
    </View>
  )
}
