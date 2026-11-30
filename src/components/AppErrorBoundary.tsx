import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props { children:ReactNode }
interface State { hasError:boolean }

export class AppErrorBoundary extends Component<Props,State> {
  state:State={hasError:false}

  static getDerivedStateFromError():State {
    return {hasError:true}
  }

  componentDidCatch(_error:Error,_info:ErrorInfo):void {
    // Keep the UI recoverable without exposing user data in diagnostics.
  }

  render() {
    if(this.state.hasError) {
      return <main className="container-app grid min-h-screen place-items-center py-10">
        <section className="card max-w-lg p-8 text-center" role="alert">
          <h1 className="text-2xl font-bold text-forest">FARMA could not load this page</h1>
          <p className="mt-3 text-slate-600">Please reload the page. If the problem continues, check the app configuration.</p>
          <button className="primary-button mt-6" onClick={()=>window.location.reload()}>Reload application</button>
        </section>
      </main>
    }
    return this.props.children
  }
}
