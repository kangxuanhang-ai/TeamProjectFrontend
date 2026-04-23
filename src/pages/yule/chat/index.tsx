import { View, Text, Input, ScrollView, Image } from '@tarojs/components'
import Taro, { useLoad, useReady } from '@tarojs/taro'
import { useState, useRef, useCallback } from 'react'
import { chatWithDeepSeek, Message } from '../../../utils/deepseek'
import './index.less'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  time: string
  loading?: boolean
}

// 预设的快捷问题
const QUICK_QUESTIONS = [
  '你好，介绍一下你自己',
  '给我讲个笑话',
  '推荐一部好看的电影',
  '今天有什么有趣的事情聊？',
]

function getTimeStr() {
  const now = new Date()
  const h = now.getHours().toString().padStart(2, '0')
  const m = now.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

function generateId() {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

export default function AIChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: generateId(),
      role: 'assistant',
      content: '你好！我是小友 🤖\n\n很高兴认识你！你可以和我聊任何话题，比如：\n• 日常闲聊\n• 知识问答\n• 故事创作\n• 娱乐推荐\n\n快来和我说说话吧～',
      time: getTimeStr()
    }
  ])
  const [inputText, setInputText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [scrollTop, setScrollTop] = useState(0)
  const scrollViewRef = useRef<string>('chat-scroll')

  useLoad(() => {
    console.log('AI 聊天页面加载')
  })

  // 滚动到底部
  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      setScrollTop(Date.now())
    }, 100)
  }, [])

  // 发送消息
  const handleSend = useCallback(async (text?: string) => {
    const sendText = (text || inputText).trim()
    if (!sendText || isLoading) return

    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: sendText,
      time: getTimeStr()
    }

    // 添加加载中的 AI 消息
    const loadingMsg: ChatMessage = {
      id: generateId(),
      role: 'assistant',
      content: '',
      time: getTimeStr(),
      loading: true
    }

    setMessages(prev => [...prev, userMsg, loadingMsg])
    setInputText('')
    setIsLoading(true)
    scrollToBottom()

    // 构建发送给 API 的历史消息（排除加载中的）
    const historyMessages: Message[] = messages
      .filter(m => !m.loading)
      .map(m => ({ role: m.role, content: m.content }))
    historyMessages.push({ role: 'user', content: sendText })

    // 调用 DeepSeek API
    const result = await chatWithDeepSeek(historyMessages)
    setMessages(prev => {
      const updated = [...prev]
      const loadingIndex = updated.findIndex(m => m.loading)
      if (loadingIndex !== -1) {
        updated[loadingIndex] = {
          ...updated[loadingIndex],
          content: result.success
            ? (result.content || '抱歉，我没有理解您的意思，请重新表述一下。')
            : `⚠️ 请求失败：${result.error}`,
          loading: false
        }
      }
      return updated
    })

    setIsLoading(false)
    scrollToBottom()
  }, [inputText, isLoading, messages, scrollToBottom])

  // 清空对话
  const handleClear = () => {
    Taro.showModal({
      title: '清空对话',
      content: '确定要清空所有对话记录吗？',
      success(res) {
        if (res.confirm) {
          setMessages([{
            id: generateId(),
            role: 'assistant',
            content: '对话已清空，我们重新开始吧！有什么想聊的？😊',
            time: getTimeStr()
          }])
        }
      }
    })
  }

  return (
    <View className='ai-chat-page'>
      {/* 顶部栏 */}
      <View className='chat-topbar'>
        <View className='bot-info'>
          <View className='bot-avatar'>
            <Text className='bot-emoji'>🤖</Text>
          </View>
          <View className='bot-meta'>
            <Text className='bot-name'>DeepSeek AI</Text>
            <View className='bot-status'>
              <View className='status-dot' />
              <Text className='status-text'>{isLoading ? '正在思考...' : '在线'}</Text>
            </View>
          </View>
        </View>
        <View className='clear-btn' onClick={handleClear}>
          <Text className='clear-text'>清空</Text>
        </View>
      </View>

      {/* 快捷问题 */}
      <ScrollView
        className='quick-questions'
        scrollX
        showScrollbar={false}
      >
        {QUICK_QUESTIONS.map((q, i) => (
          <View
            key={i}
            className='quick-item'
            onClick={() => handleSend(q)}
          >
            <Text className='quick-text'>{q}</Text>
          </View>
        ))}
      </ScrollView>

      {/* 消息列表 */}
      <ScrollView
        className='message-list'
        scrollY
        scrollTop={scrollTop}
        scrollWithAnimation
        scrollIntoView={`msg_${messages[messages.length - 1]?.id}`}
      >
        <View className='message-inner'>
          {messages.map((msg) => (
            <View
              key={msg.id}
              id={`msg_${msg.id}`}
              className={`message-row ${msg.role === 'user' ? 'user-row' : 'ai-row'}`}
            >
              {msg.role === 'assistant' && (
                <View className='msg-avatar ai-avatar'>
                  <Text className='avatar-emoji'>🤖</Text>
                </View>
              )}

              <View className={`msg-bubble ${msg.role === 'user' ? 'user-bubble' : 'ai-bubble'}`}>
                {msg.loading ? (
                  <View className='loading-dots'>
                    <View className='dot dot1' />
                    <View className='dot dot2' />
                    <View className='dot dot3' />
                  </View>
                ) : (
                  <Text className='msg-text' selectable>{msg.content}</Text>
                )}
                <Text className='msg-time'>{msg.time}</Text>
              </View>

              {msg.role === 'user' && (
                <View className='msg-avatar user-avatar'>
                  <Text className='avatar-emoji'>😊</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* 输入区域 */}
      <View className='input-bar'>
        <View className='input-wrap'>
          <Input
            className='chat-input'
            value={inputText}
            onInput={e => setInputText(e.detail.value)}
            onConfirm={() => handleSend()}
            placeholder='输入消息...'
            placeholderClass='input-placeholder'
            confirmType='send'
            disabled={isLoading}
            adjustPosition
          />
        </View>
        <View
          className={`send-btn ${(!inputText.trim() || isLoading) ? 'send-disabled' : 'send-active'}`}
          onClick={() => handleSend()}
        >
          <Text className='send-icon'>➤</Text>
        </View>
      </View>
    </View>
  )
}