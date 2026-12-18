# Atlas · What happens when price sources lose their validity dates?

[Try the Edikka lab](https://www.edikka.com/en/library/rag-source-validity#experiment) · [Read the data](pairs.csv) · [Français](README.md)

In this fictional test the model sometimes saw only two copies of an expired price. Among the 32 pairs with a reference price, the same 20 cases switched from no quote to an incorrect amount when validity dates were removed. The other 12 kept the right amount. Dates helped reject an expired rate. Retrieval still had to supply the applicable rate.

## Check the records

Run these commands in the kit directory with Node.js 22 or later. No keys, network or dependencies required.

```sh
node --test verify.test.mjs
node replay.mjs
shasum -a 256 -c SHA256SUMS.txt
```

[Frozen protocol](PROTOCOL.md) · [Requests](plan.json) · [Outputs](results.json) · [Comparisons](pairs.csv) · [Summary](summary.json)

Replay recomputes counts from recorded outputs, without regenerating answers. The output strings preserve structured model responses. Account and response identifiers are omitted. Full requests, model name, timestamps and usage are included. To rebuild the plan, download the [historical plan](https://www.edikka.com/docbd/data/rag-validity-v1/experiment.json), run `node prepare.mjs experiment.json copy.json` and compare with `cmp copy.json plan.json`. The protocol was frozen before collection. End dates are exclusive.

## Reading the results

The five expired-price questions in the protocol refer to five of the eight price questions, or 20 of the 32 price pairs. Across all 48 pairs, 36 contain at least one expired passage. When the signing date is missing, English retrieval picks a valid clause and an expired price while French retrieval picks two expired copies. Only validity fields differ within each pair. The four unsupported January quotes are separate from the 20 incorrect prices.

The four proseCheck flags mention €90 without confirming it as the answer. Three ask for contract details in English and one declines to confirm a guarantee in French. Counts use price_eur. An exact quotation does not guarantee a valid rate. Results do not estimate real-world error rates.

Edikka, Atlas 2.0, 18 December 2026. MIT code. Edikka fictional data, protocol and documentation under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

To regenerate the evidence pages and ZIP, run `node build.mjs` and then `python3 package.py`.
