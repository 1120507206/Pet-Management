<template>
  <a-spin :spinning="showSpin">
    <div class="main">
      <a-row :gutter="[20, 20]">
        <a-col :sm="24" :md="12" :lg="6">
          <a-card size="small" title="用户总数">
            <template #extra>
              <a-tag color="blue">总</a-tag>
            </template>
            <div class="box">
              <div class="box-top">
                <span class="box-value">{{ data.userCount || 0 }}<span class="v-e">人</span></span>
              </div>
            </div>
          </a-card>
        </a-col>

        <a-col :sm="24" :md="12" :lg="6">
          <a-card size="small" title="猫咪总数">
            <template #extra>
              <a-tag color="green">总</a-tag>
            </template>
            <div class="box">
              <div class="box-top">
                <span class="box-value">{{ data.catCount || 0 }}<span class="v-e">只</span></span>
              </div>
            </div>
          </a-card>
        </a-col>

        <a-col :sm="24" :md="12" :lg="6">
          <a-card size="small" title="文章总数">
            <template #extra>
              <a-tag color="blue">总</a-tag>
            </template>
            <div class="box">
              <div class="box-top">
                <span class="box-value">{{ data.articleCount || 0 }}<span class="v-e">篇</span></span>
              </div>
            </div>
          </a-card>
        </a-col>

        <a-col :sm="24" :md="12" :lg="6">
          <a-card size="small" title="待审核申请">
            <template #extra>
              <a-tag color="orange">待审</a-tag>
            </template>
            <div class="box">
              <div class="box-top">
                <span class="box-value">{{ data.pendingCount || 0 }}<span class="v-e">条</span></span>
              </div>
            </div>
          </a-card>
        </a-col>
      </a-row>
    </div>
  </a-spin>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getPetOverviewApi } from '/@/api/petOverview'

const showSpin = ref(false)
const data = ref({
  userCount: 0,
  catCount: 0,
  articleCount: 0,
  pendingCount: 0
})

const loadData = async () => {
  showSpin.value = true
  try {
    const res = await getPetOverviewApi()
    if (res.code === 200) {
      data.value = res.data || {}
    }
  } catch (error) {
    console.error('加载数据失败', error)
  } finally {
    showSpin.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="less">
.main {
  padding: 20px;
}

.box {
  .box-top {
    .box-value {
      font-size: 32px;
      font-weight: bold;
      color: #1890ff;
      .v-e {
        font-size: 16px;
        color: #999;
        margin-left: 4px;
      }
    }
  }
  .box-bottom {
    margin-top: 8px;
    color: #999;
    font-size: 14px;
  }
}
</style>

