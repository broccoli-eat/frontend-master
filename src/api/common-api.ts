import { post, get } from '@/utils/request';
export const commonApi = {
 
    //获取验证码
    getCaptcha: () => {
        return get('/common/getCaptcha', {});
    },
    // 文件上传
    uploadFile: (formData: FormData) => {
        return post('/common/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    },

};