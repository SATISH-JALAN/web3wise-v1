"use client"

import { motion } from "framer-motion"
import { useState, useEffect, useRef } from "react"
import { MessageSquare, Bot, Terminal, Send, Zap, Users, Clock, Loader2 } from "lucide-react"
import SplineViewer from "@/components/spline-viewer"
import { Suspense } from "react"

function BotAvatar3D() {
  return (
    <Float speed={3} rotationIntensity={1} floatIntensity={2}>
      <group>
        <mesh>
          <sphereGeometry args={[0.8, 32, 32]} />
          <meshStandardMaterial
            color="#8B5CF6"
            emissive="#8B5CF6"
            emissiveIntensity={0.3}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        <Text3D font="/fonts/Inter_Bold.json" size={0.3} height={0.05} position={[-0.3, -0.1, 0.81]}>
          AI
          <meshStandardMaterial color="#FFFFFF" />
        </Text3D>
      </group>
    </Float>
  )
}

const terminalCommands = [
  { command: "$ web3wise --help", output: "Web3Wise AI Assistant v2.0.1" },
  { command: "$ analyze --contract 0x742d35...", output: "✓ Contract analysis complete" },
  { command: "$ defi --strategy yield-farming", output: "📊 Generating DeFi strategy..." },
  { command: "$ nft --market-analysis", output: "🎨 NFT market trends loaded" },
]

export default function BotSupportPage() {
  const [currentCommand, setCurrentCommand] = useState(0)
  const [terminalText, setTerminalText] = useState("")
  const [chatInput, setChatInput] = useState("")
  const terminalRef = useRef<HTMLDivElement>(null)
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hello! I am Web3Wise AI. How can I assist you today?" },
  ])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Terminal animation
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentCommand((prev) => (prev + 1) % terminalCommands.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const command = terminalCommands[currentCommand]
    let index = 0
    setTerminalText("")

    const typeInterval = setInterval(() => {
      if (index < command.command.length) {
        setTerminalText(command.command.slice(0, index + 1))
        index++
      } else {
        clearInterval(typeInterval)
        setTimeout(() => {
          setTerminalText(command.command + "\n" + command.output)
        }, 500)
      }
    }, 100)

    return () => clearInterval(typeInterval)
  }, [currentCommand])

  const handleSendMessage = async () => {
    if (chatInput.trim() === "" || loading) return;

    const newMessages = [...messages, { from: "user", text: chatInput }];
    setMessages(newMessages);
    setChatInput("");
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/gemini-search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: chatInput,
          category: 'All' 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      if (data.success && data.data.summary) {
        setMessages([...newMessages, { from: "bot", text: data.data.summary }]);
      } else {
        throw new Error('Did not receive a valid summary.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      setMessages([...newMessages, { from: "bot", text: `Error: ${errorMessage}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen pt-24 bg-pure-black text-pure-white">
      {/* Hero Section */}
      <section className="relative py-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="mb-8">
              <div className="inline-flex items-center space-x-2 glass rounded-full px-6 py-3 mb-8 purple-glow">
                <Bot className="w-5 h-5 text-bright-purple" />
                <span className="text-bright-purple font-medium">AI-Powered Bot Support</span>
              </div>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-8">
              <span className="bg-gradient-to-r from-bright-purple to-light-purple bg-clip-text text-transparent">
                Instant Support
              </span>
            </h1>

            <p className="text-xl text-gray-light max-w-xl mb-12">
              Our AI assistant, powered by the latest models, provides instant, intelligent support for all your Web3
              questions.
            </p>
          </motion.div>

          {/* Right 3D Model */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.0, delay: 0.2 }}
            className="relative w-full h-[400px] lg:h-[500px]"
          >
            <Suspense fallback={<div className="w-full h-full flex items-center justify-center">Loading 3D Model...</div>}>
              <SplineViewer scene="https://prod.spline.design/xzU3XjMvmV2t5Xy0/scene.splinecode" />
            </Suspense>
          </motion.div>
        </div>
      </section>

      {/* Terminal and Chat Interface */}
      <section className="relative py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Animated Terminal */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <div className="glass rounded-3xl overflow-hidden purple-glow">
                {/* Terminal Header */}
                <div className="bg-gradient-to-r from-bright-purple/20 to-light-purple/20 px-6 py-4 border-b border-bright-purple/20">
                  <div className="flex items-center space-x-4">
                    <div className="flex space-x-2">
                      <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Terminal className="w-5 h-5 text-bright-purple" />
                      <span className="text-pure-white font-medium">Web3Wise Terminal</span>
                    </div>
                  </div>
                </div>

                {/* Terminal Content */}
                <div ref={terminalRef} className="p-6 h-96 bg-pure-black/50 font-mono text-sm overflow-hidden">
                  <div className="text-green-400 mb-4">
                    Welcome to Web3Wise AI Terminal
                    <br />
                    Type 'help' for available commands
                    <br />
                    ================================
                  </div>
                  <div className="text-pure-white">
                    <span className="text-bright-purple mr-2">{">"}</span>
                    <span>{terminalText}</span>
                    <span className="animate-pulse">_</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Web3Wise Bot */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <div className="glass rounded-3xl purple-glow h-full flex flex-col">
                {/* Chat Header */}
                <div className="bg-gradient-to-r from-bright-purple/20 to-light-purple/20 px-6 py-4 border-b border-bright-purple/20">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Bot className="w-8 h-8 text-bright-purple" />
                      <div className="absolute top-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-pure-black"></div>
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Web3Wise Bot</h3>
                      <p className="text-sm text-green-400">Online</p>
                    </div>
                  </div>
                </div>

                {/* Chat Messages */}
                <div ref={chatContainerRef} className="flex-1 p-6 space-y-6 overflow-y-auto h-96 bg-pure-black/50">
                  {messages.map((msg, index) => (
                    <div
                      key={index}
                      className={`flex items-start gap-4 ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.from === 'bot' && <Bot className="w-8 h-8 text-bright-purple flex-shrink-0" />}
                      <div
                        className={`max-w-md p-4 rounded-2xl ${
                          msg.from === 'user'
                            ? 'bg-bright-purple text-pure-white rounded-br-none'
                            : 'bg-gray-800 text-gray-light rounded-bl-none'
                        }`}
                      >
                        <p>{msg.text}</p>
                      </div>
                    </div>
                  ))}
                   {loading && (
                    <div className="flex items-start gap-4 justify-start">
                      <Bot className="w-8 h-8 text-bright-purple flex-shrink-0" />
                      <div className="max-w-md p-4 rounded-2xl bg-gray-800 text-gray-light rounded-bl-none">
                        <div className="flex items-center space-x-2">
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Thinking...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Chat Input */}
                <div className="px-6 py-4 bg-gradient-to-r from-bright-purple/20 to-light-purple/20 border-t border-bright-purple/20">
                  <div className="relative">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Ask me anything about Web3..."
                      className="w-full bg-pure-black/50 border border-bright-purple/30 rounded-full py-3 px-6 pr-16 text-pure-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-bright-purple"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={loading}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-bright-purple text-pure-white rounded-full p-3 hover:bg-light-purple transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-4xl font-bold text-center mb-16"
          >
            <span className="bg-gradient-to-r from-pure-white to-bright-purple bg-clip-text text-transparent">
              AI Assistant Features
            </span>
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Instant Responses",
                description: "Get immediate answers to your Web3 questions with lightning-fast AI processing",
                color: "from-bright-purple to-medium-purple",
              },
              {
                icon: Users,
                title: "Multi-Platform Support",
                description: "Available on Telegram, Discord, and web interface for seamless accessibility",
                color: "from-light-purple to-bright-purple",
              },
              {
                icon: Clock,
                title: "24/7 Availability",
                description: "Round-the-clock assistance with no downtime or waiting periods",
                color: "from-bright-purple to-light-purple",
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="glass glass-hover rounded-3xl p-8 text-center purple-glow-hover"
              >
                <div
                  className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-6 purple-glow`}
                >
                  <feature.icon className="w-8 h-8 text-pure-white" />
                </div>
                <h3 className="text-xl font-bold text-pure-white mb-4">{feature.title}</h3>
                <p className="text-gray-light leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="glass rounded-3xl p-12 purple-glow"
          >
            <h3 className="text-3xl font-bold text-pure-white mb-6">
              Start Chatting with{" "}
              <span className="bg-gradient-to-r from-bright-purple to-light-purple bg-clip-text text-transparent">
                Web3Wise AI
              </span>
            </h3>
            <p className="text-gray-light mb-8 max-w-2xl mx-auto">
              Join thousands of Web3 builders who rely on our AI assistant for instant guidance, market insights, and
              technical support.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <motion.button
                className="bg-gradient-to-r from-bright-purple to-light-purple text-pure-white px-8 py-4 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-bright-purple/25 transition-all duration-300 purple-pulse"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.open('https://t.me/web3wise_bot', '_blank')}
              >
                <MessageSquare className="w-5 h-5 inline mr-2" />
                Start on Telegram
              </motion.button>

              <motion.button
                className="glass glass-hover text-pure-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => alert('Web chat coming soon!')}
              >
                Try Web Interface
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
