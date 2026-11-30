class AskWidget extends React.Component {
  render() {
    return <p>Віджет «Запитай Sage» працює.</p>;
  }
}

ReactDOM.createRoot(document.getElementById("ask-root")).render(<AskWidget />);