<template>
  <div class="chat">
    <div class="chat-messages" ref="msgContainer">
      <div v-if="messages.length === 0" class="chat-empty">暂无消息，发送第一条消息吧</div>
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="chat-msg"
        :class="{ mine: msg.senderId === myUserId }"
      >
        <div class="msg-bubble">
          <div class="msg-text">{{ msg.content }}</div>
          <div class="msg-time">{{ formatDateTime(msg.sentAt) }}</div>
        </div>
      </div>
    </div>
    <div class="chat-input">
      <el-input
        v-model="inputText"
        placeholder="输入消息..."
        @keyup.enter="send"
        :disabled="sending"
      >
        <template #append>
          <el-button :icon="Promotion" @click="send" :loading="sending" />
        </template>
      </el-input>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { Promotion } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import type { OrderMessage } from '@/api/types/order'

const props = defineProps<{
  messages: OrderMessage[]
  myUserId: number | null
}>()

const emit = defineEmits<{
  send: [content: string]
}>()

const inputText = ref('')
const sending = ref(false)
const msgContainer = ref<HTMLElement>()

async function send() {
  const text = inputText.value.trim()
  if (!text || sending.value) return
  sending.value = true
  emit('send', text)
  inputText.value = ''
  await nextTick()
  scrollToBottom()
  setTimeout(() => { sending.value = false }, 500)
}

function scrollToBottom() {
  if (msgContainer.value) {
    msgContainer.value.scrollTop = msgContainer.value.scrollHeight
  }
}

watch(() => props.messages.length, () => nextTick(() => scrollToBottom()), { flush: 'post' })
</script>

<style scoped>
.chat {
  border: 1px solid var(--border-light);
  border-radius: var(--radius-base);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.chat-messages {
  flex: 1;
  height: 360px;
  overflow-y: auto;
  padding: 16px;
  background: #f9fafb;
}

.chat-empty {
  text-align: center;
  color: var(--text-placeholder);
  padding: 40px;
}

.chat-msg {
  display: flex;
  margin-bottom: 12px;
}
.chat-msg.mine {
  justify-content: flex-end;
}

.msg-bubble {
  max-width: 70%;
  padding: 10px 14px;
  border-radius: 12px;
  background: var(--bg-white);
}
.chat-msg.mine .msg-bubble {
  background: var(--primary-light);
}

.msg-text { font-size: 14px; line-height: 1.5; word-break: break-word; }
.msg-time { font-size: 11px; color: var(--text-placeholder); margin-top: 4px; }

.chat-input {
  padding: 12px;
  border-top: 1px solid var(--border-light);
  background: var(--bg-white);
}
</style>
