export default {
    USER_TOKEN :'admin_token',
    USER_TOKEN_KEY : 'user_token',
    USER_INFO : 'user_info',
    ADOPTER_TOKEN : 'adopter_token',
    ADOPTER_INFO : 'adopter_info',
    BASE_URL : import.meta.env.VITE_APP_API_URL,
    PAGE_SIZE : 5,
    PAGE_ADMIN_LOGIN : '/login'  
}
 /**
 * 配置项
 * USER_TOKEN :'admin_token' //管理员token标识
 * USER_TOKEN_KEY : 'user_token' //普通用户token标识
 * USER_INFO : 'user_info' //用户信息存储键
 * BASE_URL : import.meta.env.VITE_APP_API_URL  //接口基础路径
 * PAGE_SIZE : 5, //分页每页条数
 * PAGE_ADMIN_LOGIN : '/login'  //后台登录页面路由
 * 
 */