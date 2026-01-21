<template>
  <div>
    <div class="page-view">
      <div class="table-operations">
        <a-space>
          <a-button type="primary" @click="handleAdd">新增文章</a-button>
          <a-button @click="handleBatchDelete">批量删除</a-button>
          <a-input-search
            addon-before="标题"
            enter-button
            @search="onSearch"
            v-model:value="searchKeyword"
          />
        </a-space>
      </div>
      <a-table
        size="middle"
        rowKey="id"
        :loading="data.loading"
        :columns="columns"
        :data-source="data.dataList"
        :scroll="{ x: 'max-content' }"
        :row-selection="rowSelection"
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
          <template v-if="column.key === 'cover'">
            <img v-if="record.cover" :src="getImageUrl(record.cover)" style="width: 60px; height: 60px; object-fit: cover;" />
            <span v-else>无封面</span>
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'published' ? 'green' : 'default'">
              {{ record.status === 'published' ? '已发布' : '草稿' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'operation'">
            <span>
              <a @click="handleEdit(record)">编辑</a>
              <a-divider type="vertical" />
              <a-popconfirm title="确定删除?" ok-text="是" cancel-text="否" @confirm="confirmDelete(record)">
                <a href="#">删除</a>
              </a-popconfirm>
            </span>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      :visible="modal.visible"
      :forceRender="true"
      :title="modal.title"
      width="1000px"
      ok-text="确认"
      cancel-text="取消"
      @cancel="handleCancel"
      @ok="handleOk"
    >
      <div>
        <a-form ref="myform" :label-col="{ style: { width: '100px' } }" :model="modal.form" :rules="modal.rules">
          <a-row :gutter="24">
            <a-col span="24">
              <a-form-item label="文章标题" name="title">
                <a-input placeholder="请输入" v-model:value="modal.form.title"></a-input>
              </a-form-item>
            </a-col>
            <a-col span="24">
              <a-form-item label="封面">
                <a-upload-dragger
                  name="coverFile"
                  accept="image/*"
                  :multiple="false"
                  :before-upload="beforeUpload"
                  v-model:file-list="fileList"
                >
                  <p class="ant-upload-drag-icon">
                    <template v-if="modal.form.coverUrl">
                      <img :src="modal.form.coverUrl" style="width: 60px; height: 80px;" />
                    </template>
                    <template v-else>
                      <inbox-outlined></inbox-outlined>
                    </template>
                  </p>
                  <p class="ant-upload-text">点击或拖拽文件到此区域上传</p>
                </a-upload-dragger>
              </a-form-item>
            </a-col>
            <a-col span="24">
              <a-form-item label="文章内容" name="content">
                <div id="editor-container" style="height: 400px;"></div>
              </a-form-item>
            </a-col>
            <a-col span="24">
              <a-form-item label="状态" name="status">
                <a-select placeholder="请选择" v-model:value="modal.form.status">
                  <a-select-option value="published">已发布</a-select-option>
                  <a-select-option value="draft">草稿</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { message } from 'ant-design-vue'
import { InboxOutlined } from '@ant-design/icons-vue'
import { getArticleListApi, createArticleApi, updateArticleApi, deleteArticleApi } from '/@/api/article'
import { BASE_URL } from '/@/store/constants'

// 注意：这里需要引入富文本编辑器，可以使用Quill或WangEditor
// 由于项目可能没有安装，这里使用简单的textarea作为示例
// 实际使用时需要安装并配置富文本编辑器

const searchKeyword = ref('')
const fileList = ref([])
let editorInstance = null

const data = reactive({
  loading: false,
  dataList: [],
  page: 1,
  pageSize: 10,
  selectedRowKeys: []
})

const modal = reactive({
  visible: false,
  title: '新增文章',
  form: {
    id: null,
    title: '',
    content: '',
    status: 'published',
    coverUrl: ''
  },
  rules: {
    title: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
    // content: [{ required: true, message: '请输入文章内容', trigger: 'blur' }]
  }
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '封面', key: 'cover', width: 100 },
  { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
  { title: '浏览量', dataIndex: 'pv', key: 'pv', width: 100 },
  { title: '点赞数', dataIndex: 'likeCount', key: 'likeCount', width: 100 },
  { title: '状态', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'operation', width: 150, fixed: 'right' }
]

const rowSelection = {
  selectedRowKeys: data.selectedRowKeys,
  onChange: (selectedKeys) => {
    data.selectedRowKeys = selectedKeys
  }
}

const getImageUrl = (filename) => {
  if (!filename) return ''
  return `${BASE_URL}/api/staticfiles/article/${filename}`
}

const loadData = async () => {
  data.loading = true
  try {
    const params = {}
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    const res = await getArticleListApi(params)
    if (res.code === 200) {
      data.dataList = res.data || []
    }
  } catch (error) {
    console.error('加载数据失败', error)
  } finally {
    data.loading = false
  }
}

const onSearch = () => {
  loadData()
}

const handleAdd = async () => {
  modal.title = '新增文章'
  modal.form = {
    id: null,
    title: '',
    content: '',
    status: 'published',
    coverUrl: ''
  }
  fileList.value = []
  modal.visible = true
  await nextTick()
  initEditor()
}

const handleEdit = async (record) => {
  modal.title = '编辑文章'
  modal.form = { ...record }
  modal.form.coverUrl = getImageUrl(record.cover)
  fileList.value = []
  modal.visible = true
  await nextTick()
  initEditor(record.content)
}

const initEditor = (content = '') => {
  // 这里应该初始化富文本编辑器
  // 示例：如果使用Quill
  // import Quill from 'quill'
  // import 'quill/dist/quill.snow.css'
  // if (!editorInstance) {
  //   editorInstance = new Quill('#editor-container', {
  //     theme: 'snow'
  //   })
  // }
  // editorInstance.root.innerHTML = content
  
  // 临时方案：使用textarea
  const container = document.getElementById('editor-container')
  if (container) {
    container.innerHTML = `<textarea id="article-content" style="width: 100%; height: 100%; border: 1px solid #d9d9d9; padding: 8px; border-radius: 4px;">${content}</textarea>`
  }
}

const getEditorContent = () => {
  // 获取编辑器内容
  const textarea = document.getElementById('article-content')
  if (textarea) {
    return textarea.value
  }
  // 如果使用Quill
  // return editorInstance ? editorInstance.root.innerHTML : ''
  return modal.form.content
}

const handleOk = async () => {
  try {
    await myform.value.validate()
    const formData = new FormData()
    formData.append('title', modal.form.title)
    formData.append('content', getEditorContent())
    formData.append('status', modal.form.status)
    
    if (modal.form.id) {
      formData.append('id', modal.form.id)
    }
    
    if (fileList.value.length > 0) {
      formData.append('coverFile', fileList.value[0].originFileObj)
    }

    const res = modal.form.id
      ? await updateArticleApi(formData)
      : await createArticleApi(formData)
    
    if (res.code === 200) {
      message.success(modal.form.id ? '更新成功' : '创建成功')
      modal.visible = false
      loadData()
    }
  } catch (error) {
    if (error.errorFields) {
      return
    }
    console.error('操作失败', error)
    message.error('操作失败')
  }
}

const handleCancel = () => {
  modal.visible = false
  if (editorInstance) {
    editorInstance = null
  }
}

const handleBatchDelete = async () => {
  if (data.selectedRowKeys.length === 0) {
    message.warning('请选择要删除的数据')
    return
  }
  try {
    const res = await deleteArticleApi({ ids: data.selectedRowKeys.join(',') })
    if (res.code === 200) {
      message.success('删除成功')
      loadData()
    }
  } catch (error) {
    console.error('删除失败', error)
    message.error('删除失败')
  }
}

const confirmDelete = async (record) => {
  try {
    const res = await deleteArticleApi({ ids: record.id.toString() })
    if (res.code === 200) {
      message.success('删除成功')
      loadData()
    }
  } catch (error) {
    console.error('删除失败', error)
    message.error('删除失败')
  }
}

const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    message.error('只能上传图片文件')
    return false
  }
  const reader = new FileReader()
  reader.onload = (e) => {
    modal.form.coverUrl = e.target.result
  }
  reader.readAsDataURL(file)
  return false
}

const myform = ref()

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

