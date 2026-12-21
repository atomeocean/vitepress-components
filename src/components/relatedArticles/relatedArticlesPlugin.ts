import type { Plugin } from 'vue'
import RelatedArticles from './RelatedArticles.vue'
import { relatedArticlesKey, type RelatedArticlesOptions } from './relatedArticles'

export const RelatedArticlesPlugin: Plugin<[RelatedArticlesOptions?]> = {
  install(app, options = {}) {
    app.provide(relatedArticlesKey, options)
    app.component('RelatedArticles', RelatedArticles)
  },
}
