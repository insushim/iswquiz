import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Users, Brain, Trophy, Zap, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const features = [
  {
    icon: Brain,
    title: 'AI 문제 생성',
    description: 'Gemini AI가 교과 과정에 맞는 문제를 자동으로 생성합니다.',
    color: 'text-purple-500',
  },
  {
    icon: Users,
    title: '실시간 경쟁',
    description: '친구들과 실시간으로 퀴즈를 풀며 순위를 겨뤄보세요.',
    color: 'text-blue-500',
  },
  {
    icon: Trophy,
    title: '게이미피케이션',
    description: '레벨업, 배지, 연속 정답 보너스로 학습 동기를 높여요.',
    color: 'text-amber-500',
  },
  {
    icon: Zap,
    title: '다양한 게임 모드',
    description: '클래식, 팀전, 서바이벌 등 6가지 게임 모드를 즐겨보세요.',
    color: 'text-green-500',
  },
  {
    icon: Shield,
    title: '안전한 학습 환경',
    description: '선생님 승인제로 안전하고 건전한 학습 환경을 제공합니다.',
    color: 'text-red-500',
  },
  {
    icon: Sparkles,
    title: '맞춤형 피드백',
    description: 'AI가 학습 패턴을 분석하여 개인화된 피드백을 제공합니다.',
    color: 'text-pink-500',
  },
];

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 text-white">
        <div className="absolute inset-0 bg-[url('/patterns/grid.svg')] opacity-10" />
        <div className="container mx-auto px-4 py-24 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="text-8xl mb-6"
            >
              🎮
            </motion.div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              EduQuiz Live
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8">
              AI 기반 실시간 교육 퀴즈 플랫폼
              <br />
              학습을 게임처럼 즐겁게!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/join">
                <Button size="xl" variant="secondary" className="w-full sm:w-auto text-lg">
                  🎯 지금 참가하기
                </Button>
              </Link>
              <Link to="/register">
                <Button
                  size="xl"
                  variant="outline"
                  className="w-full sm:w-auto text-lg bg-white/10 border-white/30 hover:bg-white/20"
                >
                  회원가입
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Wave Decoration */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              fill="currentColor"
              className="text-background"
            />
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">왜 EduQuiz Live인가요?</h2>
            <p className="text-xl text-muted-foreground">
              학습을 더 재미있고 효과적으로 만드는 기능들
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <feature.icon className={`h-12 w-12 ${feature.color} mb-4`} />
                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-muted">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-4">지금 바로 시작하세요!</h2>
            <p className="text-xl text-muted-foreground mb-8">
              무료로 가입하고 AI 퀴즈의 재미를 경험해보세요
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="xl" className="w-full sm:w-auto">
                  무료로 시작하기
                </Button>
              </Link>
              <Link to="/join">
                <Button size="xl" variant="outline" className="w-full sm:w-auto">
                  퀴즈 참가하기
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2024 EduQuiz Live. 모든 권리 보유.</p>
        </div>
      </footer>
    </div>
  );
};
