/*
 * 
 * 工具方法
 */
import Constants from '@/utils/constants';

export const saveLocalStorage = (key: string, value: string) => {
    localStorage.setItem(key, value);
};

// 别名，兼容其他地方的引用
export const setLocalStorage = saveLocalStorage;

export const getLocalStorage = (key: string) => {
    return localStorage.getItem(key) || '';
};

export const clearLocalStorage = () => {
    localStorage.clear();
};

export const removeLocalStorage = (key: string) => {
    localStorage.removeItem(key);
};

export const getFileUrl = (url: string) => {
    return Constants.BASE_URL + '/' + url;
};


export const urls2Filelist = (url: any) => {
    const tlist: any = [];
    if (url) {
        url.split(',').map((item: string) => {
            let url = getFileUrl(item);
            const file = {
                name: item,
                url: url
            }
            tlist.push(file);
        });
    }
    return tlist;
};