<template>
  <div class="my-cats-view">
    <Header />
    <div class="list-title">我的猫咪</div>
    <div class="list-content">
      <a-spin :spinning="loading">
        <div class="cat-item-view" v-for="(item, index) in catList" :key="index">
          <div class="cat-info">
            <div class="cat-image">
              <img :src="getImageUrl(item.cat?.cover)" :alt="item.cat?.name" />
            </div>
            <div class="cat-details">
              <h2 class="cat-name">{{ item.cat?.name }}</h2>
              <div class="cat-meta">
                <span>品种：{{ item.cat?.breed }}</span>
                <span>年龄：{{ item.cat?.age }}个月</span>
                <span>性别：{{ item.cat?.gender }}</span>
              </div>
              <div class="hunger-info">
                <span>饥饿值：</span>
                <a-progress
                  :percent="item.cat?.hungerValue || 100"
                  :status="(item.cat?.hungerValue || 100) < 30 ? 'exception' : 'normal'"
                  style="width: 200px; display: inline-block;"
                />
              </div>
              <div class="cat-status">
                <a-tag color="green">已领养</a-tag>
                <span class="adopt-time">领养时间：{{ getFormatTime(item.createTime) }}</span>
              </div>
            </div>
          </div>
          <div class="cat-actions">
            <a-button type="primary" @click="handleFeed(item.cat?.id)" :disabled="!item.cat?.id">
              喂食
            </a-button>
          </div>
        </div>
        <a-empty v-if="catList.length === 0 && !loading" description="您还没有领养的猫咪" />
      </a-spin>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { getMyCatsApi } from '/@/api/adoption'
import { feedCatApi } from '/@/api/feed'
import { BASE_URL } from '/@/store/constants'
import { getFormatTime } from '/@/utils'
import Header from '/@/views/index/components/header.vue'
const loading = ref(false)
const catList = ref([])

const getImageUrl = (filename) => {
  if (!filename) return '/@/assets/images/demo.jpg'
  return `${BASE_URL}/api/staticfiles/cat/${filename}`
}

const loadMyCats = async () => {
  loading.value = true
  try {
    const res = await getMyCatsApi()
    if (res.code === 200) {
      catList.value = res.data || []
    }
  } catch (error) {
    console.error('加载我的猫咪失败', error)
    message.error('加载失败')
  } finally {
    loading.value = false
  }
}

const handleFeed = async (catId) => {
  if (!catId) {
    message.warning('猫咪信息不完整')
    return
  }
  try {
    const res = await feedCatApi({ catId })
    if (res.code === 200) {
      message.success('投喂成功！猫咪的饥饿值减少了')
      // 重新加载列表以更新饥饿值
      loadMyCats()
    } else {
      message.error(res.message || '投喂失败')
    }
  } catch (error) {
    console.error('投喂失败', error)
    message.error('投喂失败')
  }
}

onMounted(() => {
  loadMyCats()
})
</script>

<style scoped lang="less">
.my-cats-view {
  padding: 20px;
  margin-top: 60px;
}

.list-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 20px;
}

.list-content {
  min-height: 400px;
}

.cat-item-view {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  margin-bottom: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.cat-info {
  display: flex;
  gap: 20px;
  flex: 1;
}

.cat-image {
  width: 150px;
  height: 150px;
  border-radius: 8px;
  overflow: hidden;
}

.cat-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cat-details {
  flex: 1;
}

.cat-name {
  font-size: 20px;
  margin-bottom: 12px;
}

.cat-meta {
  display: flex;
  gap: 20px;
  margin-bottom: 12px;
  color: #666;
}

.hunger-info {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.cat-status {
  display: flex;
  align-items: center;
  gap: 16px;
}

.adopt-time {
  color: #999;
  font-size: 12px;
}

.cat-actions {
  margin-left: 20px;
}
</style>

