package expo.modules.wifi

import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class WifiModule : Module() {
  private val env by lazy {
    WifiEnvironment(appContext.reactContext?.applicationContext ?: throw WifiException.noContext())
  }
  private val connections by lazy { ConnectionReader(env) }
  private val scanner by lazy { Scanner(env) }

  override fun definition() = ModuleDefinition {
    Name("Wifi")

    OnCreate {
      appContext.reactContext?.let { WebCleaner.purgeLeftovers(it.applicationContext) }
    }

    AsyncFunction("clearWebData") {
      appContext.reactContext?.let { WebCleaner.clear(it.applicationContext) }
      Unit
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("getStatus") Coroutine { ->
      withContext(Dispatchers.IO) { env.status() }
    }

    AsyncFunction("getConnection") Coroutine { ->
      withContext(Dispatchers.IO) { connections.read() }
    }

    AsyncFunction("scan") Coroutine { ->
      withContext(Dispatchers.IO) { scanner.scan() }
    }

    AsyncFunction("ping") Coroutine { host: String, count: Int, timeoutMs: Int ->
      withContext(Dispatchers.IO) {
        env.requireWifiNetwork()
        Pinger(env.wifiBypass()).ping(host, count.coerceIn(1, 100), timeoutMs.coerceIn(100, 10_000))
      }
    }

    AsyncFunction("resolve") Coroutine { host: String ->
      withContext(Dispatchers.IO) { Tracer(env.wifiBypass()).resolve(host) }
    }

    AsyncFunction("traceHop") Coroutine { ip: String, ttl: Int, timeoutMs: Int ->
      withContext(Dispatchers.IO) {
        env.requireWifiNetwork()
        Tracer(env.wifiBypass()).hop(ip, ttl.coerceIn(1, 30), timeoutMs.coerceIn(500, 5_000))
      }
    }

    AsyncFunction("dnsQuery") Coroutine { server: String, domain: String, timeoutMs: Int ->
      withContext(Dispatchers.IO) {
        env.requireWifiNetwork()
        DnsClient(env.wifiBypass()).query(server, domain, timeoutMs.coerceIn(100, 10_000))
      }
    }

    AsyncFunction("discoverDevices") Coroutine { timeoutMs: Int ->
      withContext(Dispatchers.IO) {
        DeviceFinder(env).discover(timeoutMs.coerceIn(1_000, 60_000))
      }
    }
  }
}
