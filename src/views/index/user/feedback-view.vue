<template>
  <div class="feedback-view">
    <div class="list-title">留言反馈</div>
    <div class="feedback-content">
      <a-form :model="feedbackForm" :rules="rules" ref="formRef" layout="vertical">
        <a-form-item label="反馈标题" name="title">
          <a-input v-model:value="feedbackForm.title" placeholder="请输入反馈标题" />
        </a-form-item>
        <a-form-item label="反馈内容" name="content">
          <a-textarea
            v-model:value="feedbackForm.content"
            :rows="6"
            placeholder="请详细描述您的问题或建议"
          />
        </a-form-item>
        <a-form-item>
          <a-button type="primary" @click="handleSubmit" :loading="submitting">
            提交反馈
          </a-button>
        </a-form-item>
      </a-form>
      
      <div class="feedback-list">
        <h3>我的反馈记录</h3>
        <a-list :data-source="feedbackList" :loading="loading">
          <template #renderItem="{ item }">
            <a-list-item>
              <a-list-item-meta>
                <template #title>
                  <div class="feedback-item">
                    <span class="feedback-title">{{ item.title }}</span>
                    <a-tag :color="item.status === 'pending' ? 'orange' : 'green'">
                      {{ item.status === 'pending' ? '待处理' : '已处理' }}
                    </a-tag>
                  </div>
                </template>
                <template #description>
                  <div class="feedback-content-text">{{ item.content }}</div>
                  <div v-if="item.reply" class="feedback-reply">
                    <div class="reply-label">管理员回复：</div>
                    <div class="reply-content">{{ item.reply }}</div>
                    <div class="reply-time">{{ getFormatTime(item.replyTime) }}</div>
                  </div>
                  <div class="feedback-time">{{ getFormatTime(item.createTime) }}</div>
                </template>
              </a-list-item-meta>
            </a-list-item>
          </template>
        </a-list>
        <a-empty v-if="feedbackList.length === 0 && !loading" description="暂无反馈记录" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { createFeedbackApi, getMyFeedbackListApi } from '/@/api/feedback'
import { getFormatTime } from '/@/utils'

const formRef = ref()
const loading = ref(false)
const submitting = ref(false)
const feedbackList = ref([])
const feedbackForm = ref({
  title: '',
  content: ''
})

const rules = {
  title: [{ required: true, message: '请输入反馈标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入反馈内容', trigger: 'blur' }]
}

const loadFeedbackList = async () => {
  loading.value = true
  try {
    const res = await getMyFeedbackListApi()
    if (res.code === 200) {
      feedbackList.value = res.data || []
    }
  } catch (error) {
    console.error('加载反馈列表失败', error)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitting.value = true
    const res = await createFeedbackApi(feedbackForm.value)
    if (res.code === 200) {
      message.success('反馈提交成功')
      feedbackForm.value = {
        title: '',
        content: ''
      }
      formRef.value.resetFields()
      loadFeedbackList()
    } else {
      message.error(res.message || '提交失败')
    }
  } catch (error) {
    if (error.errorFields) {
      return
    }
    console.error('提交失败', error)
    message.error('提交失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadFeedbackList()
})
</script>

<style scoped lang="less">
.feedback-view {
  padding: 20px;
}

.list-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 20px;
}

.feedback-content {
  background: white;
  padding: 24px;
  border-radius: 8px;
}

.feedback-list {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.feedback-list h3 {
  margin-bottom: 16px;
}

.feedback-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.feedback-title {
  font-weight: bold;
}

.feedback-content-text {
  margin-bottom: 8px;
  color: #666;
}

.feedback-reply {
  margin-top: 12px;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 4px;
}

.reply-label {
  font-weight: bold;
  margin-bottom: 8px;
  color: #1890ff;
}

.reply-content {
  color: #333;
  margin-bottom: 8px;
}

.reply-time {
  color: #999;
  font-size: 12px;
}

.feedback-time {
  color: #999;
  font-size: 12px;
  margin-top: 8px;
}
</style>

