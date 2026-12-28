import "./counsel.css";
import { ChatConsole } from "./components/ChatConsole";
import { Hero } from "./components/story/Hero";
import { Steps } from "./components/story/Steps";

export default function Home() {
  return (
    <main className="experience">
      <div className="story">
        <Hero />
        <Steps />
      </div>

      <section className="chat-section" id="chat">
        <div className="chat-intro">
          <h2>궁금한 상황을 적어 주세요.</h2>
        </div>
        <ChatConsole />
      </section>
    </main>
  );
}
