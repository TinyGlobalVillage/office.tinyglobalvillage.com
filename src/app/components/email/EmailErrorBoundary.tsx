"use client";

import { Component, type ReactNode } from "react";
import { Wrapper, Icon, TextBlock, ErrorTitle, ErrorMessage, RetryBtn } from "./EmailErrorBoundary.styles";

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

type Props = { children: ReactNode };
type State = { error: Error | null };

export default class EmailErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error("[EmailClient] render error:", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <Wrapper>
          <Icon>⚠</Icon>
          <TextBlock>
            <ErrorTitle>Mail client error</ErrorTitle>
            <ErrorMessage>{this.state.error.message}</ErrorMessage>
          </TextBlock>
          <RetryBtn onClick={() => this.setState({ error: null })}>
            ↺ Retry
          </RetryBtn>
        </Wrapper>
      );
    }
    return this.props.children;
  }
}
