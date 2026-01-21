import { post } from '/@/utils/http/axios';

enum URL {
  feed = '/api/feed/feed',
}

// 投喂猫咪
const feedCatApi = async (data: any) => post<any>({ url: URL.feed, params: {}, data, headers: {} });

export { feedCatApi };

