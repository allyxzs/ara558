.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara558 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara558 demo

grafico:
	./bin/ara558 grafico > assets/grafico.svg

serve:
	./bin/ara558 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara558 grafico > /tmp/ara558-grafico-check.svg
	diff assets/grafico.svg /tmp/ara558-grafico-check.svg
	./bin/ara558 demo > /dev/null
	./bin/ara558 analisar exemplo/salao.json > /dev/null

clean:
	rm -rf node_modules dist
