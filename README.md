# AbdelQader AlKilany — personal website

This is an editable, zero-build static site. Open `index.html` for the portfolio or `playground.html` for **Spikes and Modulation**. You can also run `python3 -m http.server 8000` from this folder and open `http://localhost:8000/`.

The portfolio uses `portfolio.css` and `app.js`. The interactive lesson uses `style.css`, `playground.css`, and `playground.js`.

## Interactive lesson

The lesson has seven sections:

1. A single neuron and its outgoing signal.
2. Weighted connections and a relay neuron.
3. A connected network with excitatory and inhibitory effects. All inputs remain available for free exploration.
4. Modulatory neurons that change the relay's firing threshold.
5. Modulatory neurons that change how long input persists in the relay.
6. A replay of the same signal and noise sequence with fixed and changing parameters.
7. Research links and a note explaining the teaching model and artwork.

The simulation uses filtered synaptic input, leaky membrane integration, and threshold/reset events inspired by the [research code](https://github.com/abdalalkilani/NeuromodulationSNN/blob/main/neuromod_snn/snn.py). The displayed spike peak marks a threshold event; ion-channel action potentials are not simulated. The scene's weights, time scale, and adaptive behaviour are hand-designed for teaching rather than copied from a trained model. The memory chapter holds input coupling fixed while changing the membrane time constant so the effect of leakage is visible.

The neuron body adapts Jmarchn's [Neuron simple icon](https://commons.wikimedia.org/wiki/File:Neuron_simple_icon.svg), with its axon and terminals removed, under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

The site has not been published by these local edits.

## Homepage draft update — November 2026

The homepage now has a recent-updates strip and a full News & activities timeline, inspired by the breadth of researcher news pages but using this site's own design. See `HOMEPAGE-CHANGES.md` for the list of changes, future update instructions and items to approve before publishing. The interactive lesson was intentionally left untouched.
