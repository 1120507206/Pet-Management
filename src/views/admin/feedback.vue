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
            <a-select-option value="pending">待处理</a-select-option>
            <a-select-option value="processed">已处理</a-select-option>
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
            <a-tag :color="record.status === 'pending' ? 'orange' : 'green'">
              {{ record.status === 'pending' ? '待处理' : '已处理' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'operation'">
            <span>
              <a @click="handleReply(record)">回复</a>
              <a-divider type="vertical" />
              <a @click="handleViewDetail(record)">查看</a>
            </span>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 回复弹窗 -->
    <a-modal
      :visible="replyModal.visible"
      title="回复反馈"
      @ok="handleReplyOk"
      @cancel="replyModal.visible = false"
    >
      <a-form :model="replyForm">
        <a-form-item label="反馈标题">
          <a-input v-model:value="replyForm.title" disabled />
        </a-form-item>
        <a-form-item label="反馈内容">
          <a-textarea v-model:value="replyForm.content" :rows="4" disabled />
        </a-form-item>
        <a-form-item label="回复内容" :rules="[{ required: true, message: '请输入回复内容' }]">
          <a-textarea
            :rows="4"
            placeholder="请输入回复内容"
            v-model:value="replyForm.reply"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 详情弹窗 -->
    <a-modal
      :visible="detailModal.visible"
      title="反馈详情"
      @cancel="detailModal.visible = false"
      :footer="null"
      width="600px"
    >
      <a-descriptions :column="1" bordered>
        <a-descriptions-item label="反馈人">{{ detailData.user?.nickname || detailData.user?.username }}</a-descriptions-item>
        <a-descriptions-item label="反馈标题">{{ detailData.title }}</a-descriptions-item>
        <a-descriptions-item label="反馈内容">{{ detailData.content }}</a-descriptions-item>
        <a-descriptions-item label="反馈时间">{{ getFormatTime(detailData.createTime) }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="detailData.status === 'pending' ? 'orange' : 'green'">
            {{ detailData.status === 'pending' ? '待处理' : '已处理' }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="回复内容" v-if="detailData.reply">
          {{ detailData.reply }}
        </a-descriptions-item>
        <a-descriptions-item label="回复时间" v-if="detailData.replyTime">
          {{ getFormatTime(detailData.replyTime) }}
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { getFeedbackListApi, replyFeedbackApi } from '/@/api/feedback'
import { getFormatTime } from '/@/utils'

const selectedStatus = ref('')

const data = reactive({
  loading: false,
  dataList: [],
  page: 1,
  pageSize: 10
})

const replyModal = reactive({
  visible: false
})

const replyForm = reactive({
  id: null,
  title: '',
  content: '',
  reply: ''
})

const detailModal = reactive({
  visible: false
})

const detailData = reactive({})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '反馈人', dataIndex: ['user', 'nickname'], key: 'userName', width: 120 },
  { title: '反馈标题', dataIndex: 'title', key: 'title', ellipsis: true },
  { title: '反馈内容', dataIndex: 'content', key: 'content', ellipsis: true },
  { title: '状态', key: 'status', width: 100 },
  { title: '反馈时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'operation', width: 150, fixed: 'right' }
]

const loadData = async () => {
  data.loading = true
  try {
    const params = {}
    if (selectedStatus.value) {
      params.status = selectedStatus.value
    }
    const res = await getFeedbackListApi(params)
    if (res.code === 200) {
      data.dataList = res.data || []
    }
  } catch (error) {
    console.error('加载数据失败', error)
  } finally {
    data.loading = false
  }
}

const handleReply = (record) => {
  replyForm.id = record.id
  replyForm.title = record.title
  replyForm.content = record.content
  replyForm.reply = record.reply || ''
  replyModal.visible = true
}

const handleReplyOk = async () => {
  if (!replyForm.reply) {
    message.warning('请输入回复内容')
    return
  }
  try {
    const res = await replyFeedbackApi({
      id: replyForm.id,
      reply: replyForm.reply
    })
    if (res.code === 200) {
      message.success('回复成功')
      replyModal.visible = false
      loadData()
    }
  } catch (error) {
    console.error('回复失败', error)
    message.error('回复失败')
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

