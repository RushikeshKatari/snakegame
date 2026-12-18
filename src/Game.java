package dev.rushikeshkatari.snake;

import java.util.Random;

final class Game {
    static final int N = 17, UP = 0, RIGHT = 1, DOWN = 2, LEFT = 3;
    static final int READY = 0, RUN = 1, PAUSED = 2, LOST = 3, WON = 4;
    final int[] body = new int[N*N];
    private final Random random = new Random();
    int length, food, dir, state;
    private int next;

    Game() { reset(); }

    void reset() {
        state = READY;
        length = 4;
        dir = next = RIGHT;
        for (int i = 0; i < length; i++) body[i] = 8*N + 7 - i;
        food = 8*N + 12;
    }

    int score() { return length - 4; }
    int delay() { return Math.max(80, 210 - score()*5); }

    void toggle() {
        if (state == LOST || state == WON) reset();
        state = state == RUN ? PAUSED : RUN;
    }

    void turn(int d) {
        if (state == READY) state = RUN;
        if (state == RUN && (dir + 2) % 4 != d) next = d;
    }

    private boolean occupied(int pos, int count) {
        for (int i = 0; i < count; i++) if (body[i] == pos) return true;
        return false;
    }

    void tick() {
        if (state != RUN) return;
        dir = next;
        int x = body[0]%N, y = body[0]/N;
        if (dir == RIGHT) x++;
        if (dir == LEFT) x--;
        if (dir == UP) y--;
        if (dir == DOWN) y++;
        int head = y*N+x;
        boolean eat = head == food;
        if (x<0 || x>=N || y<0 || y>=N || occupied(head, eat ? length : length-1)) {
            state = LOST;
            return;
        }
        if (eat) length++;
        System.arraycopy(body, 0, body, 1, length-1);
        body[0] = head;
        if (!eat) return;
        if (length == body.length) {
            state = WON;
            food = -1;
            return;
        }
        int free = random.nextInt(body.length-length);
        for (int p = 0; p < body.length; p++) {
            if (!occupied(p,length) && free-- == 0) { food = p; break; }
        }
    }
}
