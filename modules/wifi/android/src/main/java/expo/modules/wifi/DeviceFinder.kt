package expo.modules.wifi

import java.io.IOException
import java.net.ConnectException
import java.net.Inet4Address
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.Socket
import java.util.concurrent.Callable
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.Future
import java.util.concurrent.TimeUnit

private const val THREADS = 128
private const val MIN_PREFIX = 24
private const val MAX_PREFIX = 30
private val PROBE_PORTS = listOf<Int?>(null, 80, 443, 445, 53, 22, 139, 8080, 62078, 8009, 7000)

class DeviceFinder(private val env: WifiEnvironment) {
  private val bypass by lazy { env.wifiBypass() }

  fun discover(timeoutMs: Int): List<Map<String, Any?>> {
    val network = env.requireWifiNetwork()
    val link = env.connectivity.getLinkProperties(network) ?: throw WifiException.notConnected()
    val own = link.linkAddresses.firstOrNull { it.address is Inet4Address }
      ?: throw WifiException.notConnected()
    val self = toInt(own.address)
    val gateway = link.routes
      .firstOrNull { it.isDefaultRoute && it.gateway is Inet4Address }
      ?.gateway
      ?.let { toInt(it) }
    val hosts = hostsOf(self, own.prefixLength.coerceIn(MIN_PREFIX, MAX_PREFIX))
    val alive = ConcurrentHashMap.newKeySet<Int>()
    alive.add(self)
    gateway?.let { alive.add(it) }

    val pool = Executors.newFixedThreadPool(THREADS)
    try {
      probeAll(pool, hosts, alive, timeoutMs * 3 / 4)
      val addresses = alive.sortedBy { it.toLong() and 0xFFFFFFFFL }
      val names = namesOf(pool, addresses, timeoutMs / 4)
      return addresses.mapIndexed { index, address ->
        mapOf(
          "ip" to toAddress(address).hostAddress,
          "name" to names[index],
          "isGateway" to (address == gateway),
          "isSelf" to (address == self)
        )
      }
    } finally {
      pool.shutdownNow()
    }
  }

  private fun probeAll(pool: ExecutorService, hosts: List<Int>, alive: MutableSet<Int>, budgetMs: Int) {
    val rounds = (hosts.size * PROBE_PORTS.size + THREADS - 1) / THREADS
    val probeMs = (budgetMs / rounds.coerceAtLeast(1)).coerceIn(150, 1_000)
    val probes = PROBE_PORTS.flatMap { port ->
      hosts.map { host ->
        Callable {
          if (host !in alive && responds(toAddress(host), port, probeMs)) alive.add(host)
        }
      }
    }
    pool.invokeAll(probes, budgetMs.toLong(), TimeUnit.MILLISECONDS)
  }

  private fun responds(address: InetAddress, port: Int?, timeoutMs: Int): Boolean = try {
    if (port == null) {
      address.isReachable(timeoutMs)
    } else {
      Socket().use { socket ->
        bypass?.bindSocket(socket)
        socket.connect(InetSocketAddress(address, port), timeoutMs)
      }
      true
    }
  } catch (e: ConnectException) {
    e.message?.contains("ECONNREFUSED") == true
  } catch (e: IOException) {
    false
  }

  private fun namesOf(pool: ExecutorService, addresses: List<Int>, budgetMs: Int): List<String?> {
    val lookups = addresses.map { address ->
      Callable<String?> {
        val target = toAddress(address)
        target.canonicalHostName.takeUnless { it == target.hostAddress }
      }
    }
    return pool.invokeAll(lookups, budgetMs.toLong(), TimeUnit.MILLISECONDS).map { valueOf(it) }
  }

  private fun valueOf(future: Future<String?>): String? =
    if (future.isCancelled) null else runCatching { future.get() }.getOrNull()

  private fun hostsOf(self: Int, prefix: Int): List<Int> {
    val mask = -1 shl (32 - prefix)
    val base = self and mask
    return (1 until mask.inv()).map { base + it }.filter { it != self }
  }

  private fun toInt(address: InetAddress): Int =
    address.address.fold(0) { total, byte -> (total shl 8) or (byte.toInt() and 0xFF) }

  private fun toAddress(value: Int): InetAddress =
    InetAddress.getByAddress(ByteArray(4) { (value ushr (24 - it * 8)).toByte() })
}
