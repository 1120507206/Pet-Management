<template>
  <div class="cat-square">
    <Header />
    <div class="cat-content">
      <div class="filter-bar">
        <a-input-search
          v-model:value="searchKeyword"
          placeholder="搜索猫咪名称"
          style="width: 300px; margin-right: 16px;"
          @search="handleSearch"
        />
        <a-select
          v-model:value="selectedBreed"
          placeholder="选择品种"
          style="width: 200px;"
          allowClear
          @change="handleBreedChange"
        >
          <a-select-option value="-1">全部</a-select-option>
          <a-select-option v-for="breed in breedList" :key="breed" :value="breed">
            {{ breed }}
          </a-select-option>
        </a-select>
      </div>
      <div class="cat-list">
        <a-row :gutter="[16, 16]">
          <a-col :xs="24" :sm="12" :md="8" :lg="6" v-for="cat in catList" :key="cat.id">
            <a-card
              hoverable
              @click="handleViewDetail(cat.id)"
            >
              <template #cover>
                <img
                  :alt="cat.name"
                  :src="getImageUrl(cat.cover)"
                  style="width: 100%; height: 200px; object-fit: cover;"
                />
              </template>
              <template #actions>
                <a-button type="primary" @click.stop="handleApply(cat.id)">申请领养</a-button>
              </template>
              <a-card-meta :title="cat.name">
                <template #description>
                  <div>
                    <div>品种：{{ cat.breed || '未知' }}</div>
                    <div>年龄：{{ cat.age || 0 }}个月</div>
                    <div>性别：{{ cat.gender || '未知' }}</div>
                  </div>
                </template>
              </a-card-meta>
            </a-card>
          </a-col>
        </a-row>
        <a-empty v-if="catList.length === 0" description="暂无猫咪" />
      </div>
    </div>
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import Header from '/@/views/index/components/header.vue'
import Footer from '/@/views/index/components/footer.vue'
import { getCatListApi, getBreedListApi } from '/@/api/cat'
import { BASE_URL } from '/@/store/constants'

const router = useRouter()
const searchKeyword = ref('')
const selectedBreed = ref('-1')
const breedList = ref([])
const catList = ref([])

const getImageUrl = (filename) => {
  if (!filename) return '/@/assets/images/demo.jpg'
  return `${BASE_URL}/api/staticfiles/cat/${filename}`
}

const handleSearch = () => {
  loadCatList()
}

const handleBreedChange = () => {
  loadCatList()
}

const loadCatList = async () => {
  try {
    const params = {}
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    if (selectedBreed.value && selectedBreed.value !== '-1') {
      params.breed = selectedBreed.value
    }
    const res = await getCatListApi(params)
    if (res.code === 200) {
      catList.value = res.data || []
    } else {
      console.error('加载失败:', res.message)
    }
  } catch (error) {
    console.error('加载猫咪列表失败', error)
    message.error('加载猫咪列表失败')
  }
}

const loadBreedList = async () => {
  try {
    const res = await getBreedListApi()
    if (res.code === 200) {
      breedList.value = res.data || []
    } else {
      console.error('加载品种列表失败:', res.message)
    }
  } catch (error) {
    console.error('加载品种列表失败', error)
  }
}

const handleViewDetail = (catId) => {
  router.push({ path: '/index/catDetail', query: { id: catId } })
}

const handleApply = (catId) => {
  const token = localStorage.getItem('user_token')
  if (!token) {
    message.warning('请先登录')
    router.push({ path: '/index/login' })
    return
  }
  router.push({ path: '/index/catDetail', query: { id: catId, apply: true } })
}

onMounted(() => {
  loadCatList()
  loadBreedList()
})
</script>

<style scoped lang="less">
.cat-square {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.cat-content {
  width: 1200px;
  margin: 20px auto;
  padding: 20px;
  background: white;
  border-radius: 8px;
  margin-top: 57px;
  min-height: 600px;
}

.filter-bar {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}

.cat-list {
  margin-top: 20px;
}

:deep(.ant-card) {
  cursor: pointer;
  margin-bottom: 16px;
  transition: all 0.3s;
}

:deep(.ant-card):hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

:deep(.ant-card-actions) {
  border-top: 1px solid #f0f0f0;
}

:deep(.ant-card-meta-title) {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
}

:deep(.ant-card-meta-description) {
  color: #666;
  font-size: 14px;
}
</style>

