import React from 'react'
export default class ErrorBoundary extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) return <main id="main-content" className="container inner-page"><h1>This page could not load.</h1><p>Please reload or contact me directly.</p><button onClick={() => window.location.reload()}>Reload</button><p><a href="mailto:ncmuthunayaka@gmail.com">Contact Nayana</a></p></main>
    return this.props.children
  }
}
