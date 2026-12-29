# Contributing to BusKr Bus Tracker

We welcome contributions from the community! Follow these steps to get started.

## Getting Started

1. Fork the repository.
2. Clone your fork:
   ```bash
   git clone https://github.com/your-username/BUS_TRACKER.git
   cd BUS_TRACKER
   ```
3. Create a feature branch:
   ```bash
   git checkout -b feature/your-feature
   ```
4. Install dependencies:
   ```bash
   npm install
   ```

## Development Setup

Start the Vite dev server:

```bash
npm run dev
```

## Code Style

- Follow `.editorconfig` and `.prettierrc.json` formatting conventions.
- Keep components modular and accessible (ARIA labels, keyboard navigation).
- Use Conventional Commits (`feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `test:`, `chore:`).
- Add unit tests under `tests/` for new utilities, routing logic, or services.

## Making a Pull Request

1. Run the test suite:
   ```bash
   npm test
   ```
2. Verify the production build:
   ```bash
   npm run build
   ```
3. Commit your changes with a clear message.
4. Push your branch and open a pull request describing what changed and why.

## Reporting Issues

When reporting issues, please include:

- A clear description of the problem
- Steps to reproduce
- Expected vs. actual behavior
- Environment details (OS, browser, Node version)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
