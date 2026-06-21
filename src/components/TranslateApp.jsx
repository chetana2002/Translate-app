import TranslateForm from "./TranslateForm";
import "./TranslateApp.css";

function TranslateApp() {
  return (
    <div className="translate-app">
      <header className="translate-app__header">
        <div className="translate-app__logo" aria-hidden="true">
          <span className="translate-app__logo-icon">Aa</span>
        </div>
        <h1 className="translate-app__title">Translate</h1>
        <p className="translate-app__subtitle">
          Type text, pick languages, and translate instantly.
        </p>
      </header>

      <main className="translate-app__main">
        <TranslateForm />
      </main>
    </div>
  );
}

export default TranslateApp;
