import { get, post } from '/@/utils/http/axios';

enum URL {
  create = '/api/feedback/create',
  myList = '/api/feedback/myList',
  list = '/api/feedback/list',
  reply = '/api/feedback/reply',
}

// 提交反馈
const createFeedbackApi = async (data: any) => post<any>({ url: URL.create, params: {}, data, headers: {} });

// 我的反馈列表
const getMyFeedbackListApi = async () => get<any>({ url: URL.myList, params: {}, data: {}, headers: {} });

// 管理员：获取反馈列表
const getFeedbackListApi = async (params: any) => get<any>({ url: URL.list, params, data: {}, headers: {} });

// 管理员：回复反馈
const replyFeedbackApi = async (data: any) => post<any>({ url: URL.reply, params: {}, data, headers: {} });

export { createFeedbackApi, getMyFeedbackListApi, getFeedbackListApi, replyFeedbackApi };

