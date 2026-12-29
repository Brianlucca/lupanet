package expo.modules.wifi

import android.content.Context
import android.webkit.WebStorage
import android.webkit.WebView
import java.io.File

private val PROFILE_FOLDERS = listOf(
  "Service Worker",
  "Code Cache",
  "GPUCache",
  "Local Storage",
  "Session Storage",
  "IndexedDB",
  "WebStorage",
  "File System",
  "databases",
  "blob_storage",
)

object WebCleaner {
  private var purged = false

  fun clear(context: Context) {
    runCatching {
      WebStorage.getInstance().deleteAllData()
      WebView(context).run {
        clearCache(true)
        destroy()
      }
    }
  }

  @Synchronized
  fun purgeLeftovers(context: Context) {
    if (purged) return
    purged = true
    runCatching {
      File(context.cacheDir, "WebView").deleteRecursively()
      val root = File(context.dataDir, "app_webview")
      listOf(root, File(root, "Default")).forEach { profile ->
        PROFILE_FOLDERS.forEach { File(profile, it).deleteRecursively() }
      }
    }
  }
}
