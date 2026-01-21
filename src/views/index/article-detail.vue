<template>
  <div class="article-detail">
    <Header />
    <div class="detail-content" v-if="articleData.id">
      <div class="article-header">
        <h1>{{ articleData.title }}</h1>
        <div class="article-meta">
          <span><a-icon type="eye" /> {{ articleData.pv || 0 }} 浏览</span>
          <span><a-icon type="like" /> {{ articleData.likeCount || 0 }} 点赞</span>
          <span>{{ getFormatTime(articleData.createTime) }}</span>
        </div>
      </div>
      <div class="article-body">
        <div v-if="articleData.cover" class="article-cover">
          <img :src="getImageUrl(articleData.cover)" style="width: 100%; max-height: 400px; object-fit: cover;" />
        </div>
        <div class="article-content" v-html="articleData.content"></div>
      </div>
      <div class="article-actions">
        <a-button
          :type="articleData.isLiked ? 'primary' : 'default'"
          :icon="articleData.isLiked ? 'like' : 'like-o'"
          @click="handleLike"
        >
          {{ articleData.isLiked ? '已点赞' : '点赞' }}
        </a-button>
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import Header from '/@/views/index/components/header.vue'
import Footer from '/@/views/index/components/footer.vue'
import { getArticleDetailApi, likeArticleApi, unlikeArticleApi } from '/@/api/article'
import { BASE_URL } from '/@/store/constants'
import { getFormatTime } from '/@/utils'

const route = useRoute()
const articleId = ref('')
const articleData = ref({})

const getImageUrl = (filename) => {
  if (!filename) return ''
  return `${BASE_URL}/api/staticfiles/article/${filename}`
}

const loadArticleDetail = async () => {
  try {
    const res = await getArticleDetailApi({ id: articleId.value })
    if (res.code === 200) {
      articleData.value = res.data || {}
    }
  } catch (error) {
    console.error('加载文章详情失败', error)
    message.error('加载失败')
  }
}

const handleLike = async () => {
  const token = localStorage.getItem('user_token')
  if (!token) {
    message.warning('请先登录')
    return
  }
  
  try {
    if (articleData.value.isLiked) {
      const res = await unlikeArticleApi({ articleId: articleId.value })
      if (res.code === 200) {
        articleData.value.isLiked = false
        articleData.value.likeCount = (articleData.value.likeCount || 0) - 1
        message.success('取消点赞成功')
      }
    } else {
      const res = await likeArticleApi({ articleId: articleId.value })
      if (res.code === 200) {
        articleData.value.isLiked = true
        articleData.value.likeCount = (articleData.value.likeCount || 0) + 1
        message.success('点赞成功')
      }
    }
  } catch (error) {
    console.error('操作失败', error)
    message.error('操作失败')
  }
}

onMounted(() => {
  articleId.value = route.query.id
  if (articleId.value) {
    loadArticleDetail()
  }
})
</script>

<style scoped lang="less">
.article-detail {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.detail-content {
  width: 900px;
  margin: 20px auto;
  padding: 40px;
  background: white;
  border-radius: 8px;
}

.article-header {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.article-header h1 {
  font-size: 28px;
  margin-bottom: 16px;
}

.article-meta {
  display: flex;
  gap: 20px;
  color: #999;
  font-size: 14px;
}

.article-body {
  margin-bottom: 30px;
}

.article-cover {
  margin-bottom: 30px;
}

.article-content {
  line-height: 1.8;
  font-size: 16px;
  color: #333;
}

.article-actions {
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  text-align: center;
}

:deep(.article-content img) {
  max-width: 100%;
  height: auto;
}
</style>

