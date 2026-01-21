import { get, post } from '/@/utils/http/axios';

enum URL {
  list = '/api/article/list',
  detail = '/api/article/detail',
  like = '/api/article/like',
  unlike = '/api/article/unlike',
  create = '/api/article/create',
  update = '/api/article/update',
  delete = '/api/article/delete',
}

// 获取文章列表
const getArticleListApi = async (params: any) => get<any>({ url: URL.list, params, data: {}, headers: {} });

// 获取文章详情
const getArticleDetailApi = async (params: any) => get<any>({ url: URL.detail, params, data: {}, headers: {} });

// 点赞文章
const likeArticleApi = async (data: any) => post<any>({ url: URL.like, params: {}, data, headers: {} });

// 取消点赞
const unlikeArticleApi = async (data: any) => post<any>({ url: URL.unlike, params: {}, data, headers: {} });

// 管理员：创建文章
const createArticleApi = async (data: any) => post<any>({ url: URL.create, params: {}, data, headers: { 'Content-Type': 'multipart/form-data;charset=utf-8' } });

// 管理员：更新文章
const updateArticleApi = async (data: any) => post<any>({ url: URL.update, params: {}, data, headers: { 'Content-Type': 'multipart/form-data;charset=utf-8' } });

// 管理员：删除文章
const deleteArticleApi = async (params: any) => post<any>({ url: URL.delete, params, headers: {} });

export { getArticleListApi, getArticleDetailApi, likeArticleApi, unlikeArticleApi, createArticleApi, updateArticleApi, deleteArticleApi };

