<template>
  <div class="cat-detail">
    <Header />
    <div class="detail-content" v-if="catData.id">
      <div class="cat-info">
        <div class="cat-images">
          <a-carousel v-if="photoList.length > 0" autoplay>
            <div v-for="(photo, index) in photoList" :key="index">
              <img :src="getImageUrl(photo)" style="width: 100%; height: 400px; object-fit: cover;" />
            </div>
          </a-carousel>
          <img v-else :src="getImageUrl(catData.cover)" style="width: 100%; height: 400px; object-fit: cover;" />
        </div>
        <div class="cat-desc">
          <h1>{{ catData.name }}</h1>
          <div class="info-item">
            <span class="label">品种：</span>
            <span class="value">{{ catData.breed }}</span>
          </div>
          <div class="info-item">
            <span class="label">年龄：</span>
            <span class="value">{{ catData.age }}个月</span>
          </div>
          <div class="info-item">
            <span class="label">性别：</span>
            <span class="value">{{ catData.gender }}</span>
          </div>
          <div class="info-item">
            <span class="label">性格：</span>
            <span class="value">{{ catData.personality }}</span>
          </div>
          <div class="info-item">
            <span class="label">饥饿值：</span>
            <a-progress :percent="catData.hungerValue || 100" :status="catData.hungerValue < 30 ? 'exception' : 'normal'" />
          </div>
          <div class="info-item">
            <span class="label">状态：</span>
            <a-tag :color="getStatusColor(catData.status)">{{ getStatusText(catData.status) }}</a-tag>
          </div>
          <div class="description">
            <h3>详细介绍</h3>
            <p>{{ catData.description || '暂无介绍' }}</p>
          </div>
          <div class="actions">
            <a-button type="primary" size="large" @click="handleApply" :disabled="catData.status !== 'available'">
              申请领养
            </a-button>
          </div>
        </div>
      </div>
      <div class="cat-dynamics">
        <h2>近期动态</h2>
        <a-timeline>
          <a-timeline-item v-for="dynamic in dynamics" :key="dynamic.id">
            <p>{{ dynamic.content }}</p>
            <span class="time">{{ getFormatTime(dynamic.createTime) }}</span>
          </a-timeline-item>
          <a-empty v-if="dynamics.length === 0" description="暂无动态" />
        </a-timeline>
      </div>
    </div>
    <Footer />
    
    <!-- 申请领养弹窗 -->
    <a-modal
      v-model:visible="applyModalVisible"
      title="申请领养"
      @ok="handleSubmitApply"
      @cancel="applyModalVisible = false"
    >
      <a-form :model="applyForm">
        <a-form-item label="申请理由" :rules="[{ required: true, message: '请输入申请理由' }]">
          <a-textarea
            v-model:value="applyForm.reason"
            :rows="4"
            placeholder="请说明您的领养理由"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import Header from '/@/views/index/components/header.vue'
import Footer from '/@/views/index/components/footer.vue'
import { getCatDetailApi } from '/@/api/cat'
import { applyAdoptionApi } from '/@/api/adoption'
import { BASE_URL } from '/@/store/constants'
import { getFormatTime } from '/@/utils'

const route = useRoute()
const router = useRouter()
const catId = ref('')
const catData = ref({})
const dynamics = ref([])
const applyModalVisible = ref(false)
const applyForm = ref({
  reason: ''
})

const photoList = computed(() => {
  if (catData.value.photoList && Array.isArray(catData.value.photoList)) {
    return catData.value.photoList
  }
  if (catData.value.photos) {
    try {
      return JSON.parse(catData.value.photos)
    } catch (e) {
      return []
    }
  }
  return []
})

const getImageUrl = (filename) => {
  if (!filename) return ''
  return `${BASE_URL}/api/staticfiles/cat/${filename}`
}

const getStatusColor = (status) => {
  const colorMap = {
    available: 'green',
    adopted: 'blue',
    sick: 'red',
    other: 'default'
  }
  return colorMap[status] || 'default'
}

const getStatusText = (status) => {
  const textMap = {
    available: '可领养',
    adopted: '已领养',
    sick: '生病',
    other: '其他'
  }
  return textMap[status] || '未知'
}

const loadCatDetail = async () => {
  try {
    const res = await getCatDetailApi({ id: catId.value })
    if (res.code === 200) {
      catData.value = res.data || {}
      dynamics.value = res.data.dynamics || []
    }
  } catch (error) {
    console.error('加载猫咪详情失败', error)
    message.error('加载失败')
  }
}

const handleApply = () => {
  const token = localStorage.getItem('user_token')
  if (!token) {
    message.warning('请先登录')
    router.push({ path: '/index/login' })
    return
  }
  applyModalVisible.value = true
}

const handleSubmitApply = async () => {
  if (!applyForm.value.reason) {
    message.warning('请输入申请理由')
    return
  }
  if (!catId.value) {
    message.warning('猫咪ID不能为空')
    return
  }
  try {
    const res = await applyAdoptionApi({
      catId: Number(catId.value), // 确保是数字类型
      reason: applyForm.value.reason
    })
    if (res.code === 200) {
      message.success('申请成功，等待审核')
      applyModalVisible.value = false
      applyForm.value.reason = ''
    } else {
      message.error(res.message || '申请失败')
    }
  } catch (error) {
    console.error('申请失败', error)
    message.error('申请失败')
  }
}

onMounted(() => {
  catId.value = route.query.id
  if (catId.value) {
    loadCatDetail()
    if (route.query.apply === 'true') {
      handleApply()
    }
  }
})
</script>

<style scoped lang="less">
.cat-detail {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.detail-content {
  width: 1200px;
  margin: 20px auto;
  padding: 20px;
  background: white;
  border-radius: 8px;
}

.cat-info {
  display: flex;
  gap: 20px;
  margin-bottom: 40px;
}

.cat-images {
  flex: 1;
  max-width: 500px;
}

.cat-desc {
  flex: 1;
}

.cat-desc h1 {
  font-size: 24px;
  margin-bottom: 20px;
}

.info-item {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
}

.info-item .label {
  font-weight: bold;
  width: 80px;
}

.info-item .value {
  flex: 1;
}

.description {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.description h3 {
  margin-bottom: 10px;
}

.actions {
  margin-top: 30px;
}

.cat-dynamics {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.cat-dynamics h2 {
  margin-bottom: 20px;
}

.time {
  color: #999;
  font-size: 12px;
}
</style>

