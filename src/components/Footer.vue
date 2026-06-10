<template>
    <div class="version">
      <span class="copyright">©2020-{{ currentYear }} 宠物领养系统后台</span>
      <span class="contact" @click="showContactDialog">联系我们</span>
    </div>
  </template>
  <script setup>
    import dayjs from 'dayjs';
    import { ElMessageBox } from 'element-plus';
    
    const currentYear = dayjs().year();
    
    // 显示联系我们弹窗
    const showContactDialog = () => {
      ElMessageBox.alert('联系电话：13531111111', '联系我们', {
        confirmButtonText: '确定',
        callback: () => {
          // 弹窗关闭后的回调
        }
      });
    };
  </script>
  
  <style lang="less" scoped>
    .version {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 20px;
    }
    
    .copyright, .contact {
      font-size: 14px;
      color: rgba(0, 0, 0, 0.45);
      cursor: default;
    }
    
    .contact {
      cursor: pointer;
      &:hover {
        color: #0a0e14;
        text-decoration: underline;
      }
    }
  </style>