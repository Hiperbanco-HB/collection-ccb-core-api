#!/usr/bin/env node

import { main } from "./src/certificate-formatter";

if (require.main === module) {
  void main();
}

export {};
