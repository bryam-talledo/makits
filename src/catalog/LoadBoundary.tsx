import { Component, type ReactNode } from 'preact/compat';
import { ErrorNotice } from '../shared/ui/Notices';

/** El código de una herramienta se descarga al elegirla: sin conexión, se avisa en vez de dejar la página en blanco. */
export default class LoadBoundary extends Component<{ message: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError = () => ({ failed: true });

  render() {
    return this.state.failed ? <ErrorNotice>{this.props.message}</ErrorNotice> : this.props.children;
  }
}
