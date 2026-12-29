package expo.modules.wifi

import android.net.Network
import java.io.IOException
import java.net.ConnectException
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.Socket
import java.util.concurrent.TimeUnit
import kotlin.math.ceil
import kotlinx.coroutines.delay

private const val INTERVAL_MS = 300L
private val TCP_PORTS = listOf(443, 80, 53)
private val REPLY = Regex("""icmp_seq=(\d+) .*time=([\d.]+) ms""")

class Pinger(private val network: Network?) {
  suspend fun ping(host: String, count: Int, timeoutMs: Int): Map<String, Any?> {
    val address = resolve(host) ?: return result(host, "icmp", List(count) { null })
    if (network == null) {
      val samples = icmp(address.hostAddress!!, count, timeoutMs)
      if (samples.any { it != null }) return result(host, "icmp", samples)
    }
    return result(host, "tcp", tcp(address, count, timeoutMs))
  }

  private fun result(host: String, method: String, samples: List<Double?>): Map<String, Any?> =
    mapOf("host" to host, "method" to method, "samplesMs" to samples)

  private fun resolve(host: String): InetAddress? = try {
    val name = host.trim()
    if (name.isEmpty()) null else network?.getByName(name) ?: InetAddress.getByName(name)
  } catch (e: IOException) {
    null
  }

  private suspend fun icmp(ip: String, count: Int, timeoutMs: Int): List<Double?> {
    val binary = if (':' in ip) "/system/bin/ping6" else "/system/bin/ping"
    val waitSeconds = ceil(timeoutMs / 1_000.0).toInt()
    val process = try {
      ProcessBuilder(binary, "-c", "$count", "-i", "${INTERVAL_MS / 1_000.0}", "-W", "$waitSeconds", ip)
        .redirectErrorStream(true)
        .start()
    } catch (e: IOException) {
      return List(count) { null }
    }
    try {
      awaitExit(process, count * INTERVAL_MS + timeoutMs + 2_000L)
      return parse(process, count, timeoutMs)
    } finally {
      process.destroy()
    }
  }

  private suspend fun awaitExit(process: Process, limitMs: Long) {
    val deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(limitMs)
    while (System.nanoTime() < deadline) {
      try {
        process.exitValue()
        return
      } catch (e: IllegalThreadStateException) {
        delay(50)
      }
    }
    process.destroy()
  }

  private fun parse(process: Process, count: Int, timeoutMs: Int): List<Double?> {
    val samples = MutableList<Double?>(count) { null }
    try {
      process.inputStream.bufferedReader().forEachLine { line ->
        val match = REPLY.find(line) ?: return@forEachLine
        val index = match.groupValues[1].toInt() - 1
        val time = match.groupValues[2].toDoubleOrNull()
        if (index in samples.indices && time != null && time <= timeoutMs) samples[index] = time
      }
    } catch (e: IOException) {
      return samples
    }
    return samples
  }

  private suspend fun tcp(address: InetAddress, count: Int, timeoutMs: Int): List<Double?> {
    val port = TCP_PORTS.firstOrNull { connect(address, it, timeoutMs) != null } ?: TCP_PORTS.first()
    return List(count) { index ->
      if (index > 0) delay(INTERVAL_MS)
      connect(address, port, timeoutMs)
    }
  }

  private fun connect(address: InetAddress, port: Int, timeoutMs: Int): Double? {
    val start = System.nanoTime()
    return try {
      Socket().use { socket ->
        network?.bindSocket(socket)
        socket.connect(InetSocketAddress(address, port), timeoutMs)
      }
      elapsedMs(start)
    } catch (e: ConnectException) {
      if (e.message?.contains("ECONNREFUSED") == true) elapsedMs(start) else null
    } catch (e: IOException) {
      null
    }
  }
}

fun elapsedMs(startNanos: Long): Double = (System.nanoTime() - startNanos) / 1_000_000.0
