import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import {
  Tag,
  ShieldCheck,
  Crown,
  Trophy,
  ArrowClockwise,
  ChatCircleDots,
  Sparkle,
  XCircle,
  CheckCircle,
} from "@phosphor-icons/react";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster, toast } from "@/components/ui/sonner";
import { Reel } from "@/components/Reel";
import "@/App.css";

const LOGO =
  "https://customer-assets.emergentagent.com/job_5c154864-0f49-4138-8b4a-8272c2e176e6/artifacts/opfok4f1_Logo.png";

const range = (start, end) =>
  Array.from({ length: end - start + 1 }, (_, i) => start + i);

const POOL_BRONZE = range(10, 20).map((n) => `-${n}%`);
const POOL_SSL = range(1, 10).map((n) => `-${n}%`);
const POOL_WIN = ["LOST", "WON", "LOST", "LOST", "WON", "LOST"];

const sanitizeOrder = (s) => s.trim().replace(/[\/#\[\]\.]/g, "_");

function drawResults() {
  return {
    discountBronzeGC: Math.floor(Math.random() * 11) + 10, // 10..20
    discountSSL: Math.floor(Math.random() * 10) + 1, // 1..10
    wonGrandChamp: Math.random() < 0.05, // 5%
    grandChampFor2: Math.random() < 0.2, // 20%
  };
}

const renderDiscount = (val) => <span className="reel-discount">{val}</span>;
const renderWin = (val) => (
  <span className={val === "WON" ? "reel-win" : "reel-lose"}>{val}</span>
);

function App() {
  const [phase, setPhase] = useState("input"); // input | playing
  const [username, setUsername] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [results, setResults] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleStart = async (e) => {
    e.preventDefault();
    const u = username.trim();
    const o = orderNumber.trim();
    if (!u || !o) {
      toast.error("Please enter your G2G username and order number.");
      return;
    }
    const orderId = sanitizeOrder(o);
    if (!orderId) {
      toast.error("Invalid order number.");
      return;
    }
    setLoading(true);
    try {
      const ref = doc(db, "spins", orderId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        toast.error(
          "This order number has already been used to spin the roulette."
        );
        setLoading(false);
        return;
      }
      const res = drawResults();
      await setDoc(ref, {
        g2gUsername: u,
        orderNumber: orderId,
        results: res,
        createdAt: serverTimestamp(),
      });
      setResults(res);
      setRevealed(false);
      setPhase("playing");
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => setRevealed(true), 4500);
    } catch (err) {
      console.error(err);
      if (err?.code === "permission-denied") {
        toast.error(
          "This order number has already been used to spin the roulette."
        );
      } else {
        toast.error("Firebase connection error. Please try again in a moment.");
      }
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPhase("input");
    setResults(null);
    setRevealed(false);
    setOrderNumber("");
  };

  return (
    <div className="aa-root">
      <div className="aa-bg" aria-hidden />
      <div className="aa-grain" aria-hidden />
      <Toaster position="top-center" richColors />

      <main className="aa-container">
        <AnimatePresence mode="wait">
          {phase === "input" ? (
            <motion.section
              key="input"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="aa-hero"
            >
              <img src={LOGO} alt="Aalltrac" className="aa-logo" data-testid="brand-logo" />
              <p className="aa-kicker">AALLTRAC × G2G</p>
              <h1 className="aa-title" data-testid="main-title">
                The <span className="aa-grad">Aalltrac</span> Roulette
              </h1>
              <p className="aa-subtitle">
                4 roulettes spun simultaneously. Guaranteed discounts and a
                chance to win a Grand Champion account.
              </p>

              <form onSubmit={handleStart} className="aa-card" data-testid="entry-form">
                <div className="aa-field">
                  <label className="aa-label" htmlFor="g2g">G2G Username</label>
                  <Input
                    id="g2g"
                    data-testid="g2g-username-input"
                    className="aa-input"
                    placeholder="e.g. AalltracBuyer"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="off"
                  />
                </div>
                <div className="aa-field">
                  <label className="aa-label" htmlFor="order">G2G Order Number</label>
                  <Input
                    id="order"
                    data-testid="order-number-input"
                    className="aa-input aa-mono"
                    placeholder="e.g. 1234567890"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    autoComplete="off"
                  />
                  <span className="aa-hint">
                    An order already used cannot spin the roulette again.
                  </span>
                </div>
                <Button
                  type="submit"
                  className="aa-cta"
                  disabled={loading}
                  data-testid="spin-button"
                >
                  {loading ? "Connecting…" : "Spin the 4 roulettes"}
                  <Sparkle weight="fill" />
                </Button>
              </form>
            </motion.section>
          ) : (
            <motion.section
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="aa-play"
            >
              <header className="aa-play-head">
                <img src={LOGO} alt="Aalltrac" className="aa-logo-sm" />
                <div>
                  <p className="aa-kicker">Spinning for</p>
                  <h2 className="aa-player" data-testid="player-name">{username}</h2>
                </div>
              </header>

              <div className="aa-grid" data-testid="roulette-grid">
                <RouletteCard
                  testId="roulette-card-1"
                  icon={<Tag weight="fill" />}
                  accent="cyan"
                  title="Bronze → GC Discount"
                  subtitle="On any account from Bronze to Grand Champion"
                  reel={
                    <Reel
                      testId="reel-1"
                      pool={POOL_BRONZE}
                      targetIndex={results.discountBronzeGC - 10}
                      delay={0}
                      renderItem={renderDiscount}
                    />
                  }
                  revealed={revealed}
                  resultText={`${results.discountBronzeGC}% discount`}
                  win
                />
                <RouletteCard
                  testId="roulette-card-2"
                  icon={<ShieldCheck weight="fill" />}
                  accent="cyan"
                  title="SSL Accounts Discount"
                  subtitle="On any SSL account"
                  reel={
                    <Reel
                      testId="reel-2"
                      pool={POOL_SSL}
                      targetIndex={results.discountSSL - 1}
                      delay={0.3}
                      renderItem={renderDiscount}
                    />
                  }
                  revealed={revealed}
                  resultText={`${results.discountSSL}% discount`}
                  win
                />
                <RouletteCard
                  testId="roulette-card-3"
                  icon={<Crown weight="fill" />}
                  accent="pink"
                  title="Free Grand Champion account"
                  subtitle="Chance: 5%"
                  reel={
                    <Reel
                      testId="reel-3"
                      pool={POOL_WIN}
                      targetIndex={results.wonGrandChamp ? POOL_WIN.indexOf("WON") : POOL_WIN.indexOf("LOST")}
                      delay={0.6}
                      renderItem={renderWin}
                    />
                  }
                  revealed={revealed}
                  resultText={results.wonGrandChamp ? "Free GC account!" : "Not this time"}
                  win={results.wonGrandChamp}
                />
                <RouletteCard
                  testId="roulette-card-4"
                  icon={<Trophy weight="fill" />}
                  accent="pink"
                  title="Grand Champion for €3"
                  subtitle="Chance: 20%"
                  reel={
                    <Reel
                      testId="reel-4"
                      pool={POOL_WIN}
                      targetIndex={results.grandChampFor2 ? POOL_WIN.indexOf("WON") : POOL_WIN.indexOf("LOST")}
                      delay={0.9}
                      renderItem={renderWin}
                    />
                  }
                  revealed={revealed}
                  resultText={results.grandChampFor2 ? "GC account for €3!" : "Not this time"}
                  win={results.grandChampFor2}
                />
              </div>

              <AnimatePresence>
                {revealed && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="aa-claim"
                    data-testid="claim-banner"
                  >
                    <div className="aa-claim-icon">
                      <ChatCircleDots weight="fill" />
                    </div>
                    <div className="aa-claim-body">
                      <h3 className="aa-claim-title">How do I claim my rewards?</h3>
                      <p className="aa-claim-text">
                        Send a message to <strong>Aalltrac</strong> on G2G. We
                        will create a <strong>special listing in your name</strong> on
                        the platform with your discount / reward, ready for your
                        next order.
                      </p>
                      <Button
                        variant="outline"
                        className="aa-replay"
                        onClick={reset}
                        data-testid="replay-button"
                      >
                        <ArrowClockwise weight="bold" />
                        Use another order
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

const RouletteCard = ({ testId, icon, accent, title, subtitle, reel, revealed, resultText, win }) => {
  const highlighted = revealed && win;
  return (
    <motion.div
      data-testid={testId}
      className={`aa-rc aa-rc-${accent} ${highlighted ? "aa-rc-win" : ""}`}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="aa-rc-head">
        <span className={`aa-rc-icon aa-rc-icon-${accent}`}>{icon}</span>
        <div>
          <h3 className="aa-rc-title">{title}</h3>
          <p className="aa-rc-sub">{subtitle}</p>
        </div>
      </div>
      {reel}
      <AnimatePresence>
        {revealed && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`aa-rc-result ${win ? "aa-rc-result-win" : "aa-rc-result-lose"}`}
            data-testid={`${testId}-result`}
          >
            {win ? <CheckCircle weight="fill" /> : <XCircle weight="fill" />}
            <span>{resultText}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default App;
;
