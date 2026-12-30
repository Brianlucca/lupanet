package expo.modules.wifi

import android.net.Network
import java.io.IOException
import java.net.InetAddress
import kotlin.math.ceil

private val HOP = Regex("""^From (\S+?):?\s.*(?:Time to live|Hop limit)""", RegexOption.IGNORE_CASE)
private val DIRECT = Regex("""bytes from .*time=([\d.]+) ms""")

class Tracer(private val network: Network?) {
  fun resolve(host: String): String? = try {
    val name = host.trim()
    if (name.isEmpty() || name.startsWith("-")) {
      null
    } else {
      (network?.getByName(name) ?: InetAddress.getByName(name)).hostAddress
    }
  } catch (e: IOException) {
    null
  }

  fun hop(host: String, ttl: Int, timeoutMs: Int): Map<String, Any?> {
    val target = resolve(host) ?: return reply(null, null, false)
    val output = run(target, ttl, timeoutMs)
    time(output)?.let { return reply(target, it, true) }
    val hop = output.firstNotNullOfOrNull { HOP.find(it)?.groupValues?.get(1) }
      ?: return reply(null, null, false)
    return reply(hop, time(run(hop, null, timeoutMs)), false)
  }

  private fun reply(ip: String?, ms: Double?, reached: Boolean): Map<String, Any?> =
    mapOf("ip" to ip, "ms" to ms, "reached" to reached)

  private fun time(output: List<String>): Double? =
    output.firstNotNullOfOrNull { DIRECT.find(it)?.groupValues?.get(1)?.toDoubleOrNull() }

  private fun run(ip: String, ttl: Int?, timeoutMs: Int): List<String> {
    val binary = if (':' in ip) "/system/bin/ping6" else "/system/bin/ping"
    val waitSeconds = ceil(timeoutMs / 1_000.0).toInt()
    val command = mutableListOf(binary, "-n", "-c", "1", "-W", "$waitSeconds", "-w", "${waitSeconds + 1}")
    if (ttl != null) command.addAll(listOf("-t", "$ttl"))
    command.add(ip)
    val process = try {
      ProcessBuilder(command).redirectErrorStream(true).start()
    } catch (e: IOException) {
      return emptyList()
    }
    return try {
      val lines = process.inputStream.bufferedReader().readLines()
      process.waitFor()
      lines
    } catch (e: IOException) {
      emptyList()
    } finally {
      process.destroy()
    }
  }
}
