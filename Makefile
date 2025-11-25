.PHONY: build up down logs shell-api shell-socket

build:
	docker-compose build

up:
	docker-compose up -d

down:
	docker-compose down

logs:
	docker-compose logs -f

shell-api:
	docker-compose exec api sh

shell-socket:
	docker-compose exec socket sh

# Run the test suite inside Docker
test:
    docker-compose -f docker-compose.test.yml up --abort-on-container-exit --exit-code-from test