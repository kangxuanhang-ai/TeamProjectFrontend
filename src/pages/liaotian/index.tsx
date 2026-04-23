import { View, Text, Image, Input, ScrollView } from '@tarojs/components'
import { useState, useEffect } from 'react'
import Taro from '@tarojs/taro'
import './index.less'

const API_BASE = 'http://localhost:3000/chat'

interface User {
  id: number
  username: string
  nickname: string
  avatar: string
}

interface Conversation {
  id: number
  nickname: string
  avatar: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
}

export default function ChatList() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [searchText, setSearchText] = useState('')

  useEffect(() => {
    const user = Taro.getStorageSync<User>('currentUser')
    if (user) {
      setCurrentUser(user)
      loadConversations(user.id)
    } else {
      login()
    }
  }, [])

  const loadUsers = async (): Promise<User[]> => {
    try {
      const res = await Taro.request({
        url: `${API_BASE}/users`,
        method: 'GET'
      })
      if (res.data.code === 200) {
        return res.data.data as User[]
      }
      return []
    } catch (e) {
      console.log('加载用户失败', e)
      return []
    }
  }

  const login = async () => {
    const users = await loadUsers()
    if (users.length === 0) {
      Taro.showModal({
        title: '提示',
        content: '请先在MySQL数据库中添加用户',
        showCancel: false
      })
      return
    }
    
    Taro.showActionSheet({
      itemList: users.map(u => u.nickname),
      success: (res) => {
        const user = users[res.tapIndex]
        Taro.setStorageSync('currentUser', user)
        setCurrentUser(user)
        Taro.showToast({ title: `登录成功: ${user.nickname}`, icon: 'success' })
        loadConversations(user.id)
      }
    })
  }

  const loadConversations = async (userId: number) => {
    try {
      const res = await Taro.request({
        url: `${API_BASE}/conversation/${userId}`,
        method: 'GET'
      })
      if (res.data.code === 200 && res.data.data.length > 0) {
        setConversations(res.data.data.map((c: any) => ({
          id: c.friend_id,
          nickname: c.nickname,
          avatar: c.avatar,
          lastMessage: c.last_msg,
          lastMessageTime: new Date(c.update_time).toLocaleTimeString(),
          unreadCount: 0
        } as Conversation)))
      } else {
        const users = await loadUsers()
        setConversations(users.filter(u => u.id !== userId).map(u => ({
          id: u.id,
          nickname: u.nickname,
          avatar: u.avatar,
          lastMessage: '点击开始聊天...',
          lastMessageTime: '--',
          unreadCount: 0
        } as Conversation)))
      }
    } catch (e) {
      console.log('加载会话失败', e)
    }
  }

  const goChat = (user: Conversation) => {
    if (!currentUser) return
    Taro.navigateTo({
      url: `/pages/room/index?userId=${currentUser.id}&nickname=${user.nickname}&toUserId=${user.id}&avatar=${user.avatar}`
    })
  }

  return (
    <View className='chat-list'>
      <View className='header'>
        <Text className='title'>友圈</Text>
        <View className='header-right'>
          <Text className='icon-search'>🔍</Text>
          <Text className='icon-add'>➕</Text>
        </View>
      </View>

      <View className='search-bar'>
        <Input
          className='search-input'
          placeholder='搜索'
          value={searchText}
          onInput={(e) => setSearchText(e.detail.value)}
        />
      </View>

      <ScrollView className='list-content' scrollY>
        {currentUser && (
          <View className='user-info' onClick={login}>
            <Image className='avatar' src={currentUser.avatar} mode='aspectFill' />
            <View className='info'>
              <Text className='name'>{currentUser.nickname}</Text>
              <Text className='tip'>点击切换账号</Text>
            </View>
          </View>
        )}

        {conversations.map((item) => (
          <View
            key={item.id}
            className='conversation-item'
            onClick={() => goChat(item)}
          >
            <Image className='avatar' src={item.avatar} mode='aspectFill' />
            <View className='content'>
              <View className='top'>
                <Text className='name'>{item.nickname}</Text>
                <Text className='time'>{item.lastMessageTime}</Text>
              </View>
              <Text className='last-msg'>{item.lastMessage}</Text>
            </View>
            {item.unreadCount > 0 && (
              <View className='badge'>
                <Text>{item.unreadCount}</Text>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  )
}
