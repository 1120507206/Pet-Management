<template>
  <div>
    <div class="page-view">
      <div class="table-operations">
        <a-space>
          <a-select
            v-model:value="selectedStatus"
            placeholder="选择状态"
            style="width: 150px;"
            @change="loadData"
          >
            <a-select-option value="">全部</a-select-option>
            <a-select-option value="pending">待审核</a-select-option>
            <a-select-option value="approved">已通过</a-select-option>
            <a-select-option value="rejected">已拒绝</a-select-option>
          </a-select>
        </a-space>
      </div>
      <a-table
        size="middle"
        rowKey="id"
        :loading="data.loading"
        :columns="columns"
        :data-source="data.dataList"
        :scroll="{ x: 'max-content' }"
        :pagination="{
          size: 'default',
          current: data.page,
          pageSize: data.pageSize,
          onChange: (current) => (data.page = current),
          showSizeChanger: false,
          showTotal: (total) => `共${total}条数据`,
        }"
      >
        <template #bodyCell="{ text, record, index, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-if="column.key === 'operation'">
            <span v-if="record.status === 'pending'">
              <a @click="handleReview(record, 'approved')">通过</a>
              <a-divider type="vertical" />
              <a @click="handleReview(record, 'rejected')">拒绝</a>
            </span>
            <span v-else>
              <a @click="handleViewDetail(record)">查看</a>
            </span>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 审核弹窗 -->
    <a-modal
      :visible="reviewModal.visible"
      :title="reviewModal.title"
      @ok="handleReviewOk"
      @cancel="reviewModal.visible = false"
    >
      <a-form :model="reviewForm">
        <a-form-item label="审核备注">
          <a-textarea
            :rows="4"
            placeholder="请输入审核备注（可选）"
            v-model:value="reviewForm.reviewComment"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 详情弹窗 -->
    <a-modal
      :visible="detailModal.visible"
      title="申请详情"
      @cancel="detailModal.visible = false"
      :footer="null"
      width="600px"
    >
      <a-descriptions :column="1" bordered>
        <a-descriptions-item label="申请人">{{ detailData.user?.nickname || detailData.user?.username }}</a-descriptions-item>
        <a-descriptions-item label="猫咪名称">{{ detailData.cat?.name }}</a-descriptions-item>
        <a-descriptions-item label="品种">{{ detailData.cat?.breed }}</a-descriptions-item>
        <a-descriptions-item label="申请理由">{{ detailData.reason }}</a-descriptions-item>
        <a-descriptions-item label="申请时间">{{ getFormatTime(detailData.createTime) }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="getStatusColor(detailData.status)">{{ getStatusText(detailData.status) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="审核时间" v-if="detailData.reviewTime">
          {{ getFormatTime(detailData.reviewTime) }}
        </a-descriptions-item>
        <a-descriptions-item label="审核备注" v-if="detailData.reviewComment">
          {{ detailData.reviewComment }}
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { getAdoptionListApi, reviewAdoptionApi } from '/@/api/adoption'
import { getFormatTime } from '/@/utils'

const selectedStatus = ref('pending')

const data = reactive({
  loading: false,
  dataList: [],
  page: 1,
  pageSize: 10
})

const reviewModal = reactive({
  visible: false,
  title: '审核申请',
  applicationId: null,
  status: ''
})

const reviewForm = reactive({
  reviewComment: ''
})

const detailModal = reactive({
  visible: false
})

const detailData = reactive({})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '申请人', dataIndex: ['user', 'nickname'], key: 'userName', width: 120 },
  { title: '猫咪名称', dataIndex: ['cat', 'name'], key: 'catName', width: 120 },
  { title: '品种', dataIndex: ['cat', 'breed'], key: 'breed', width: 100 },
  { title: '申请理由', dataIndex: 'reason', key: 'reason', ellipsis: true },
  { title: '状态', key: 'status', width: 100 },
  { title: '申请时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'operation', width: 150, fixed: 'right' }
]

const getStatusColor = (status) => {
  const colorMap = {
    pending: 'orange',
    approved: 'green',
    rejected: 'red'
  }
  return colorMap[status] || 'default'
}

const getStatusText = (status) => {
  const textMap = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return textMap[status] || '未知'
}

const loadData = async () => {
  data.loading = true
  try {
    const params = {}
    if (selectedStatus.value) {
      params.status = selectedStatus.value
    }
    const res = await getAdoptionListApi(params)
    if (res.code === 200) {
      data.dataList = res.data || []
    }
  } catch (error) {
    console.error('加载数据失败', error)
  } finally {
    data.loading = false
  }
}

const handleReview = (record, status) => {
  reviewModal.applicationId = record.id
  reviewModal.status = status
  reviewModal.title = status === 'approved' ? '通过申请' : '拒绝申请'
  reviewForm.reviewComment = ''
  reviewModal.visible = true
}

const handleReviewOk = async () => {
  try {
    const res = await reviewAdoptionApi({
      id: reviewModal.applicationId,
      status: reviewModal.status,
      reviewComment: reviewForm.reviewComment
    })
    if (res.code === 200) {
      message.success('审核成功')
      reviewModal.visible = false
      loadData()
    }
  } catch (error) {
    console.error('审核失败', error)
    message.error('审核失败')
  }
}

const handleViewDetail = (record) => {
  Object.assign(detailData, record)
  detailModal.visible = true
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="less">
.page-view {
  padding: 20px;
}

.table-operations {
  margin-bottom: 16px;
}
</style>

