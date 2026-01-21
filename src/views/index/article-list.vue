<template>
  <div class="article-list">
    <Header />
    <div class="article-content">
      <div class="filter-bar">
        <a-input-search
          v-model:value="searchKeyword"
          placeholder="搜索文章标题"
          style="width: 400px;"
          @search="handleSearch"
        />
      </div>
      <div class="article-list-content">
        <a-row :gutter="[16, 16]">
          <a-col :xs="24" :sm="12" :md="8" v-for="article in articleList" :key="article.id">
            <a-card
              hoverable
              @click="handleViewDetail(article.id)"
            >
              <template #cover>
                <img
                  :alt="article.title"
                  :src="getImageUrl(article.cover)"
                  style="width: 100%; height: 200px; object-fit: cover;"
                  @error="handleImageError"
                />
              </template>
              <a-card-meta :title="article.title">
                <template #description>
                  <div class="article-meta">
                    <span><EyeOutlined /> {{ article.pv || 0 }}</span>
                    <span><LikeOutlined /> {{ article.likeCount || 0 }}</span>
                    <span>{{ getFormatTime(article.createTime) }}</span>
                  </div>
                </template>
              </a-card-meta>
            </a-card>
          </a-col>
        </a-row>
        <a-empty v-if="articleList.length === 0" description="暂无文章" />
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { EyeOutlined, LikeOutlined } from '@ant-design/icons-vue'
import Header from '/@/views/index/components/header.vue'
import Footer from '/@/views/index/components/footer.vue'
import { getArticleListApi } from '/@/api/article'
import { BASE_URL } from '/@/store/constants'
import { getFormatTime } from '/@/utils'

const router = useRouter()
const searchKeyword = ref('')
const articleList = ref([])

const getImageUrl = (filename) => {
  if (!filename) return '/@/assets/images/demo.jpg'
  return `${BASE_URL}/api/staticfiles/article/${filename}`
}

const handleImageError = (e) => {
  e.target.src = '/@/assets/images/demo.jpg'
}

const handleSearch = () => {
  loadArticleList()
}

const loadArticleList = async () => {
  try {
    const params = {}
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    const res = await getArticleListApi(params)
    if (res.code === 200) {
      articleList.value = res.data || []
    }
  } catch (error) {
    console.error('加载文章列表失败', error)
  }
}

const handleViewDetail = (articleId) => {
  router.push({ path: '/index/articleDetail', query: { id: articleId } })
}

onMounted(() => {
  loadArticleList()
})
</script>

<style scoped lang="less">
.article-list {
  min-height: 100vh;
  background-color: #f5f5f5;
  margin-top: 60px;
  padding: 20px;
}

.article-content {
  width: 1200px;
  margin: 20px auto;
  padding: 20px;
  background: white;
  border-radius: 8px;
}

.filter-bar {
  margin-bottom: 20px;
}

.article-list-content {
  margin-top: 20px;
}

.article-meta {
  display: flex;
  gap: 16px;
  color: #999;
  font-size: 12px;
}

:deep(.ant-card) {
  cursor: pointer;
  margin-bottom: 16px;
}
</style>

