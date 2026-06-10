<template>
  <div class="common-layout">
    <el-container>
      <el-header style="height: 90px;">
        <Header></Header>
      </el-header>
      <el-container>
        <el-aside class="pdm-sidebar pdm-sidebar--dark">
          <LeftMenu></LeftMenu>
        </el-aside>
        <el-container>
          <div class="pdm-content__wrapper">
            <el-main class="pdm-content">
              <el-card :body-style="siteContent.siteContentViewHeight" shadow="hover">
                <router-view />
              </el-card>
            </el-main>
            <el-footer class="layout-footer">
              <Footer></Footer>
            </el-footer>
          </div>
        </el-container>
      </el-container>
    </el-container>
  </div>
</template>
<script setup>
import Header from '../components/Header.vue';
import LeftMenu from '../components/LeftMenu.vue';
import Footer from '../components/Footer.vue';

import { ref, reactive} from 'vue';
//内容区相关常量 
const siteContent = reactive({
  documentClientHeight: 0,
  siteContentViewHeight: {},
  height: null,
});

//调用计算内容区域的高度方法，计算高度
loadSiteContentViewHeight()

//计算内容区域的高度
function loadSiteContentViewHeight() {
  //窗口的高度
  siteContent.documentClientHeight = document.documentElement.clientHeight 
  //内容区域的高度
  let height = siteContent.documentClientHeight - 90 - 100;
  siteContent.height = height
  siteContent.siteContentViewHeight = { minHeight: height + "px" }

}
//窗口大小变化时，重新计算内容区域的高度
window.onresize = () => {
  loadSiteContentViewHeight()
}
</script>
<style lang="less">
@import url('../styles/style.less');
</style>