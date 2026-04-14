package com.live.luplive.agora.token;

public interface PackableEx extends Packable {
    void unmarshal(ByteBuf in);
}
