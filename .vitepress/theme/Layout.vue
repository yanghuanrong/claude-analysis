<script setup>
import DefaultTheme from 'vitepress/theme'
import { computed } from 'vue'
import { useData } from 'vitepress'

const { Layout } = DefaultTheme
const { page, frontmatter } = useData()

const sectionMap = {
  '00': '导读',
  '01': '第一部分｜建立世界观',
  '02': '第一部分｜建立世界观',
  '03': '第二部分｜运行时内核',
  '04': '第二部分｜运行时内核',
  '05': '第二部分｜运行时内核',
  '06': '第三部分｜约束与复杂度控制',
  '07': '第三部分｜约束与复杂度控制',
  '08': '第三部分｜约束与复杂度控制',
  '09': '第四部分｜平台与协作',
  '10': '第四部分｜平台与协作',
  '11': '第五部分｜方法与反思',
  '12': '第五部分｜方法与反思',
  '13': '第五部分｜方法与反思',
  '14': '第五部分｜方法与反思',
  '15': '第五部分｜方法与反思'
}

const chapterMeta = computed(() => {
  const rawTitle = page.value.title || ''
  const path = page.value.relativePath || ''
  const fileMatch = path.match(/book\/(\d{2})-/)
  const fileCode = fileMatch?.[1]
  const section = frontmatter.value.section || (fileCode ? sectionMap[fileCode] : '')
  const isBookPage = path.startsWith('book/') && !path.endsWith('preface.md')
  if (!isBookPage || !rawTitle) return null

  const chapterMatch = rawTitle.match(/^第\s*([0-9]+)\s*章[:：]\s*(.+)$/)
  if (chapterMatch) {
    return {
      kicker: `Chapter ${chapterMatch[1]}`,
      title: chapterMatch[2],
      section
    }
  }

  return {
    kicker: section || '导读',
    title: rawTitle,
    section
  }
})
</script>

<template>
  <Layout>
    <template #doc-before>
      <div v-if="chapterMeta" class="book-doc-hero">
        <p class="book-doc-kicker">{{ chapterMeta.kicker }}</p>
        <h1 class="book-doc-title">{{ chapterMeta.title }}</h1>
        <p v-if="chapterMeta.section" class="book-doc-section">{{ chapterMeta.section }}</p>
      </div>
    </template>
  </Layout>
</template>
